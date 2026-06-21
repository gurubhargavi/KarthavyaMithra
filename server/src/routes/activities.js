const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middlewares/auth');

router.get('/', activityController.listActivities);
router.get('/recommendations', authenticate, activityController.getRecommendations);
router.get('/:id', activityController.getActivityById);
router.post('/', authenticate, activityController.createActivity);
router.post('/:id/join', authenticate, activityController.joinActivity);
router.post('/:id/complete', authenticate, activityController.completeActivity);

module.exports = router;
