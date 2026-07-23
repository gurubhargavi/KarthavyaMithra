const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate } = require('../middlewares/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const notifications = await dbApi.getCollection('notifications');
    return res.json(
      notifications
        .filter((notification) => notification.recipientId === req.user.uid)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    );
  } catch (err) {
    console.error('listNotifications error:', err.message);
    return res.status(500).json({ error: 'Failed to load notifications' });
  }
});

router.put('/read', authenticate, async (req, res) => {
  try {
    const notifications = await dbApi.getCollection('notifications');
    const mine = notifications.filter((notification) => notification.recipientId === req.user.uid && !notification.read);
    await Promise.all(mine.map((notification) => dbApi.updateDocument('notifications', notification.id, { read: true })));
    return res.json({ message: 'All notifications marked read', updated: mine.length });
  } catch (err) {
    console.error('markAllNotificationsRead error:', err.message);
    return res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

router.put('/:id/read', authenticate, async (req, res) => {
  try {
    const notification = await dbApi.getDocument('notifications', req.params.id);
    if (!notification || notification.recipientId !== req.user.uid) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    await dbApi.updateDocument('notifications', notification.id, { read: true });
    return res.json({ message: 'Notification marked read' });
  } catch (err) {
    console.error('markNotificationRead error:', err.message);
    return res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

module.exports = router;
