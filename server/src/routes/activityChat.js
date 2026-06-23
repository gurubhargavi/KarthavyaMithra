const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middlewares/auth');

router.get('/activities/:id/messages', authenticate, chatController.listActivityMessages);
router.post('/activities/:id/messages', authenticate, chatController.postActivityMessage);

module.exports = router;

