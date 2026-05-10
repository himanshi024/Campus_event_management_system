const Message = require('../models/Message');

// @desc    Get all messages for a specific room
// @route   GET /api/messages/:roomId
// @access  Public (for now)
const getMessages = async (req, res) => {
  try {
    // Fetch the last 50 messages for this room, oldest first
    const messages = await Message.find({ room: req.params.roomId })
      .sort({ createdAt: 1 })
      .limit(50);
      
    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getMessages
};
