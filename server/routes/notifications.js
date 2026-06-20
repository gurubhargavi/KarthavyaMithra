const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate } = require('../middleware/auth');

// GET USER NOTIFICATIONS
router.get('/', authenticate, async (req, res) => {
  try {
    const list = await dbApi.queryCollection('notifications', n => n.recipientId === req.user.uid);
    // Sort descending by creation date
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(list);
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ error: 'Failed to retrieve notifications' });
  }
});

// MARK ALL NOTIFICATIONS AS READ
router.put('/read', authenticate, async (req, res) => {
  try {
    const list = await dbApi.queryCollection('notifications', n => n.recipientId === req.user.uid && !n.read);
    
    for (const notif of list) {
      await dbApi.updateDocument('notifications', notif.id, { read: true });
    }

    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Mark read error:', err);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// MARK SINGLE NOTIFICATION AS READ
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    const notif = await dbApi.getDocument('notifications', req.params.id);
    if (!notif) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (notif.recipientId !== req.user.uid) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await dbApi.updateDocument('notifications', req.params.id, { read: true });
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    console.error('Mark read single error:', err);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

module.exports = router;
