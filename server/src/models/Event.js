const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add an event title"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
    },
    date: {
      type: Date,
      required: [true, "Please add a date for the event"],
    },
    location: {
      type: String,
      required: [true, "Please add a location"],
    },
    locationCoordinates: {
      lat: {
        type: Number,
      },
      lng: {
        type: Number,
      },
    },
    bannerUrl: {
      type: String,
      default: "https://via.placeholder.com/600x300",
    },
    attendees: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        attended: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
