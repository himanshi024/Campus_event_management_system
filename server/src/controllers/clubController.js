const Club = require("../models/Club");

// @desc    Get all clubs
// @route   GET /api/clubs
// @access  Public
const getClubs = async (req, res) => {
  try {
    const clubs = await Club.find().populate("members", "name email");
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
    const club = await Club.findById(req.params.id).populate("members", "name email");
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
    if (req.file && req.file.path) {
      logoUrl = req.file.path;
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

module.exports = {
  getClubs,
  getClub,
  createClub
};
