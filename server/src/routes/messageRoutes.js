const express = require('express');
const { getMessages } = require('../controllers/messageController');

const router = express.Router();

router.route('/:roomId').get(getMessages);

module.exports = router;
