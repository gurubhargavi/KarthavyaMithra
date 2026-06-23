const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middlewares/auth');

router.get('/communities/:id/messages', authenticate, chatController.listCommunityMessages);
router.post('/communities/:id/messages', authenticate, chatController.postCommunityMessage);

module.exports = router;

