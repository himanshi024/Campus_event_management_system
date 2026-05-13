const express = require("express");
const { processQuery } = require("../controllers/chatbotController");
const router = express.Router();

router.post("/", processQuery);

module.exports = router;
