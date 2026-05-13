const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("cloudinary").v2;

// We configure cloudinary here, but it relies on process.env details
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "gatherx_uploads",
    allowedFormats: ["jpg", "png", "jpeg", "webp"],
  },
});

//middleware
const upload = multer({ storage: storage });

module.exports = upload;
