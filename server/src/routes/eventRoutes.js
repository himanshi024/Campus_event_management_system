const express = require("express");
const {
  getEvents,
  createEvent,
  rsvpEvent,
  markAttendance
} = require("../controllers/eventController");

const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router
  .route("/")
  .get(getEvents)
  // Protected route, uses multer for event banner upload
  .post(protect, authorize("super_admin", "club_admin"), upload.single("banner"), createEvent);

router
  .route("/:id/rsvp")
  .post(protect, authorize("student", "club_admin", "super_admin"), rsvpEvent);

router
  .route("/:id/attend")
  .post(protect, markAttendance);

module.exports = router;
