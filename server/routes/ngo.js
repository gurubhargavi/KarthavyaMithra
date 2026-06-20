const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

// GET NGO DASHBOARD METRICS (NGO/Admin only)
router.get('/dashboard-stats', authenticate, authorize(['NGO', 'Admin']), async (req, res) => {
  try {
    const ngoId = req.user.uid;
    const activities = await dbApi.getCollection('activities');
    const ngoActivities = activities.filter(a => a.organizerId === ngoId);

    const upcoming = ngoActivities.filter(a => a.status === 'upcoming').length;
    const completed = ngoActivities.filter(a => a.status === 'completed').length;
    
    // Calculate total volunteers approved
    let totalVolunteersTracked = 0;
    let totalHoursGiven = 0;
    let totalTreesPlanted = 0;
    let totalTeachingHours = 0;

    ngoActivities.forEach(act => {
      totalVolunteersTracked += (act.participants || []).length;
      if (act.status === 'completed') {
        totalHoursGiven += (act.participants || []).length * 4; // 4 hours flat per participant
        totalTreesPlanted += (act.treesPlanted || 0);
        totalTeachingHours += (act.teachingHours || 0);
      }
    });

    res.json({
      activitiesCount: ngoActivities.length,
      upcomingCount: upcoming,
      completedCount: completed,
      totalVolunteersTracked,
      totalHoursGiven,
      totalTreesPlanted,
      totalTeachingHours
    });
  } catch (err) {
    console.error('NGO stats error:', err);
    res.status(500).json({ error: 'Failed to retrieve NGO statistics' });
  }
});

// GET VOLUNTEER LISTS FOR NGO ACTIVITIES
router.get('/volunteers', authenticate, authorize(['NGO', 'Admin']), async (req, res) => {
  try {
    const ngoId = req.user.uid;
    const activities = await dbApi.getCollection('activities');
    const ngoActivities = activities.filter(a => a.organizerId === ngoId);
    
    const participations = await dbApi.getCollection('participations');
    const allUsers = await dbApi.getCollection('users');

    const activityMap = new Map(ngoActivities.map(a => [a.id, a]));
    const userMap = new Map(allUsers.map(u => [u.uid, u]));

    const volunteerLogs = participations
      .filter(p => activityMap.has(p.activityId))
      .map(p => {
        const user = userMap.get(p.userId) || {};
        const activity = activityMap.get(p.activityId) || {};
        return {
          id: p.id,
          userId: p.userId,
          userName: user.name || 'Unknown',
          userEmail: user.email || '',
          userAvatar: user.avatar || '',
          activityId: p.activityId,
          activityTitle: activity.title,
          date: activity.date,
          status: p.status, // joined, completed
          hoursLogged: p.hoursLogged
        };
      });

    res.json(volunteerLogs);
  } catch (err) {
    console.error('NGO volunteer retrieval error:', err);
    res.status(500).json({ error: 'Failed to retrieve volunteers list' });
  }
});

// APPROVE INDIVIDUAL VOLUNTEER LOG (Sign off hours)
router.post('/approve-volunteer', authenticate, authorize(['NGO', 'Admin']), async (req, res) => {
  const { participationId, status = 'completed', hours = 4 } = req.body;

  if (!participationId) {
    return res.status(400).json({ error: 'Participation ID is required' });
  }

  try {
    const part = await dbApi.getDocument('participations', participationId);
    if (!part) {
      return res.status(404).json({ error: 'Participation log not found' });
    }

    const activity = await dbApi.getDocument('activities', part.activityId);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.organizerId !== req.user.uid && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Unauthorized: Only organizer can approve hours' });
    }

    if (part.status === 'completed') {
      return res.status(400).json({ error: 'Participation is already signed off' });
    }

    // Update participation log
    await dbApi.updateDocument('participations', participationId, {
      status,
      hoursLogged: Number(hours)
    });

    // Update volunteer profile metrics
    const volunteer = await dbApi.getDocument('users', part.userId);
    if (volunteer) {
      const newHours = (volunteer.volunteerHours || 0) + Number(hours);
      const newScore = (volunteer.impactScore || 0) + Number(hours) * 10 + 20;

      // Badges
      const badges = [...(volunteer.badges || [])];
      if (newHours >= 12 && !badges.includes('Volunteer Hero')) {
        badges.push('Volunteer Hero');
      }

      await dbApi.updateDocument('users', part.userId, {
        volunteerHours: newHours,
        impactScore: newScore,
        badges
      });

      // Send notification
      await dbApi.addDocument('notifications', {
        recipientId: part.userId,
        title: 'Hours Approved! 🎖️',
        message: `Your participation in '${activity.title}' was approved by ${req.user.name}. ${hours} hours logged.`,
        type: 'achievement',
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    res.json({ message: 'Volunteer hours approved successfully!' });
  } catch (err) {
    console.error('Volunteer hours approval error:', err);
    res.status(500).json({ error: 'Failed to approve volunteer hours' });
  }
});

module.exports = router;
