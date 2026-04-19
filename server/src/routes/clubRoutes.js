const express = require("express");
const {
  getClubs,
  getClub,
  createClub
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
  .route("/:id")
  .get(getClub);

module.exports = router;
