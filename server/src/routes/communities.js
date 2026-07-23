const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const { authenticate } = require('../middlewares/auth');

router.get('/', communityController.listCommunities);
router.get('/:id', communityController.getCommunityById);
router.post('/', authenticate, communityController.createCommunity);
router.put('/:id', authenticate, communityController.updateCommunity);
router.delete('/:id', authenticate, communityController.deleteCommunity);
router.post('/:id/join', authenticate, communityController.joinCommunity);
router.post('/:id/leave', authenticate, communityController.leaveCommunity);
router.post('/:id/discussions', authenticate, communityController.postDiscussion);

module.exports = router;
