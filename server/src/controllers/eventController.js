const Event = require("../models/Event");

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    // Optionally filter by club ID later ?clubId=...
    let query = {};
    if (req.query.clubId) {
        query.club = req.query.clubId;
    }

    const events = await Event.find(query).populate("club", "name logoUrl");
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Club Admin / Super Admin)
const createEvent = async (req, res) => {
  try {
    const { title, description, club, date, location, lat, lng } = req.body;
    let bannerUrl = undefined;

    if (req.file && req.file.path) {
      bannerUrl = req.file.path;
    }

    const eventData = {
        title,
        description,
        club,
        date,
        location,
        bannerUrl
    };

    if (lat && lng) {
        eventData.locationCoordinates = { lat, lng };
    }

    const event = await Event.create(eventData);

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    RSVP to an event
// @route   POST /api/events/:id/rsvp
// @access  Private (Student)
const rsvpEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ success: false, error: "Event not found" });
        }

        // Check if user already RSVP'd
        const alreadyAttending = event.attendees.find(
            (attendee) => attendee.user.toString() === req.user.id
        );

        if (alreadyAttending) {
             return res.status(400).json({ success: false, error: "Already RSVP'd" });
        }

        event.attendees.push({ user: req.user.id, attended: false });
        await event.save();

        res.status(200).json({ success: true, data: event });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

module.exports = {
  getEvents,
  createEvent,
  rsvpEvent
};
