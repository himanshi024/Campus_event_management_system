const Club = require("../models/Club");
const Event = require("../models/Event");

// @desc    Process chatbot query
// @route   POST /api/chatbot
// @access  Public (or Private)
const processQuery = async (req, res) => {
  try {
    const { message } = req.body;
    const query = message.toLowerCase();

    // 1. Fetch data for "context"
    const [clubs, events] = await Promise.all([
      Club.find({}, 'name description'),
      Event.find({}, 'title date location').limit(5)
    ]);

    let response = "";

    // 2. Simple Rule-based / Keyword AI logic
    if (query.includes("clubs") || query.includes("list")) {
      const clubNames = clubs.map(c => c.name).join(", ");
      response = `Currently, we have ${clubs.length} active clubs: ${clubNames}. Which one are you interested in?`;
    } 
    else if (query.includes("event") || query.includes("upcoming") || query.includes("next")) {
      if (events.length > 0) {
        const eventList = events.map(e => `${e.title} (on ${new Date(e.date).toLocaleDateString()})`).join(", ");
        response = `Here are the upcoming events: ${eventList}. You can RSVP for them on their details page!`;
      } else {
        response = "There are no upcoming events scheduled at the moment. Keep an eye out!";
      }
    }
    else if (query.includes("hello") || query.includes("hi")) {
      response = "Hello! I'm the GatherX Assistant. I can help you find clubs, check upcoming events, or answer questions about campus life. What's on your mind?";
    }
    else if (query.includes("ieee")) {
      const ieee = clubs.find(c => c.name.toLowerCase().includes("ieee"));
      response = ieee ? `IEEE is ${ieee.description}. They usually host great tech workshops!` : "I couldn't find specific info on IEEE right now.";
    }
    else {
      response = "That's a great question! I'm still learning, but you can explore all our clubs and events right here on the dashboard. Is there anything specific about events or clubs you'd like to know?";
    }

    // In a real production app, you would send the query + context to OpenAI/Gemini here.
    res.status(200).json({ success: true, response });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { processQuery };
