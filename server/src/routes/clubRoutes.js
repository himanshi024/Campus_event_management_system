const express = require("express");
const {
  getClubs,
  getClub,
  createClub,
  joinClub,
  approveMember
} = require("../controllers/clubController");

const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router
  .route("/")
  .get(getClubs)
  // Protected route, must be super_admin or club_admin. Uses multer for logo upload
  .post(protect, authorize("super_admin", "club_admin"), upload.single("logo"), createClub);

router
  .route("/:id/join")
  .post(protect, joinClub);

router
  .route("/:id/approve/:userId")
  .post(protect, authorize("club_admin", "super_admin"), approveMember);

router
  .route("/:id")
  .get(getClub);

module.exports = router;
