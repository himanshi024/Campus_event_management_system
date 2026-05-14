const Club = require("../models/Club");

// @desc    Get all clubs
// @route   GET /api/clubs
// @access  Public
const getClubs = async (req, res) => {
  try {
    const clubs = await Club.find()
      .populate("members", "name email")
      .populate("pendingMembers", "name email");
    res.status(200).json({ success: true, count: clubs.length, data: clubs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single club
// @route   GET /api/clubs/:id
// @access  Public
const getClub = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate("members", "name email")
      .populate("pendingMembers", "name email");
    if (!club) {
      return res.status(404).json({ success: false, error: "Club not found" });
    }
    res.status(200).json({ success: true, data: club });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new club
// @route   POST /api/clubs
// @access  Private (Club Admin / Super Admin)
const createClub = async (req, res) => {
  try {
    const { name, description, instagramHandle, contactEmail } = req.body;
    let logoUrl = undefined;

    // If an image was uploaded via Multer/Cloudinary, grab its URL
    if (req.file && req.file.filename) {
      logoUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const club = await Club.create({
      name,
      description,
      instagramHandle,
      contactEmail,
      logoUrl,
    });

    res.status(201).json({ success: true, data: club });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Join a club (Request membership)
// @route   POST /api/clubs/:id/join
// @access  Private (Student)
const joinClub = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({ success: false, error: "Club not found" });
    }

    // Check if user is already a member or pending
    if (club.members.includes(req.user.id)) {
      return res.status(400).json({ success: false, error: "You are already a member of this club" });
    }
    if (club.pendingMembers.includes(req.user.id)) {
      return res.status(400).json({ success: false, error: "Your membership request is already pending approval" });
    }

    club.pendingMembers.push(req.user.id);
    await club.save();

    res.status(200).json({ success: true, message: "Membership request sent. Waiting for admin approval.", data: club });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Approve a membership request
// @route   POST /api/clubs/:id/approve/:userId
// @access  Private (Club Admin / Super Admin)
const approveMember = async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ success: false, error: "Club not found" });

    const { userId } = req.params;

    // Remove from pending, add to members
    if (!club.pendingMembers.includes(userId)) {
      return res.status(400).json({ success: false, error: "User has no pending request for this club" });
    }

    club.pendingMembers = club.pendingMembers.filter(id => id.toString() !== userId);
    club.members.push(userId);
    await club.save();

    res.status(200).json({ success: true, message: "Member approved successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getClubs,
  getClub,
  createClub,
  joinClub,
  approveMember
};
