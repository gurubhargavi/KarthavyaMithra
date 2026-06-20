const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

// GET ALL ACTIVITIES (WITH FILTERS & SEARCH)
router.get('/', async (req, res) => {
  try {
    const { category, status, search, location } = req.query;
    let activities = await dbApi.getCollection('activities');

    if (category) {
      activities = activities.filter(a => a.category.toLowerCase() === category.toLowerCase());
    }

    if (status) {
      activities = activities.filter(a => a.status.toLowerCase() === status.toLowerCase());
    }

    if (location) {
      const loc = location.toLowerCase();
      activities = activities.filter(a => a.location.toLowerCase().includes(loc));
    }

    if (search) {
      const q = search.toLowerCase();
      activities = activities.filter(a => 
        a.title.toLowerCase().includes(q) || 
        a.description.toLowerCase().includes(q)
      );
    }

    res.json(activities);
  } catch (err) {
    console.error('Fetch activities error:', err);
    res.status(500).json({ error: 'Failed to retrieve activities' });
  }
});

// GET SMART RECOMMENDATIONS (Authenticated Users)
router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const userId = req.user.uid;
    const userInterests = req.user.interests || [];
    const userSkills = req.user.skills || [];

    // Get all activities and communities
    const allActivities = await dbApi.getCollection('activities');
    const allCommunities = await dbApi.getCollection('communities');
    
    // Find user's joined communities
    const userCommunities = allCommunities.filter(c => c.members.includes(userId));
    const joinedCategories = userCommunities.map(c => c.category.toLowerCase());

    // Filter to only 'upcoming' or 'active' events that user hasn't joined yet
    const openActivities = allActivities.filter(a => 
      a.status !== 'completed' && 
      !a.participants.includes(userId)
    );

    // Score activities based on relevance
    const scored = openActivities.map(act => {
      let score = 0;

      // Rule 1: Matches user interests
      const matchesInterest = userInterests.some(interest => 
        act.category.toLowerCase().includes(interest.toLowerCase()) ||
        act.title.toLowerCase().includes(interest.toLowerCase())
      );
      if (matchesInterest) score += 30;

      // Rule 2: Matches category of user's joined communities
      const matchesCommunityCategory = joinedCategories.some(cat => 
        act.category.toLowerCase().includes(cat)
      );
      if (matchesCommunityCategory) score += 25;

      // Rule 3: Matches user skills (e.g. teaching, coding)
      const matchesSkills = userSkills.some(skill => 
        act.category.toLowerCase().includes(skill.toLowerCase()) || 
        act.description.toLowerCase().includes(skill.toLowerCase())
      );
      if (matchesSkills) score += 20;

      // Rule 4: Dynamic default boost to make recommendations diverse
      score += Math.floor(Math.random() * 5); 

      return { ...act, recommendationScore: score };
    });

    // Sort by recommendation score descending
    const recommendations = scored
      .filter(item => item.recommendationScore > 5)
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 5); // top 5 recommendations

    res.json(recommendations);
  } catch (err) {
    console.error('Recommendations error:', err);
    res.status(500).json({ error: 'Failed to compute recommendations' });
  }
});

// GET SINGLE ACTIVITY DETAILS (WITH ENRICHED PARTICIPANTS & ORGANIZER)
router.get('/:id', async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    const organizer = await dbApi.getDocument('users', activity.organizerId);
    if (organizer) {
      delete organizer.passwordHash;
    }

    const allUsers = await dbApi.getCollection('users');
    const participantProfiles = allUsers
      .filter(u => activity.participants.includes(u.uid))
      .map(u => {
        const profile = { ...u };
        delete profile.passwordHash;
        return profile;
      });

    res.json({
      ...activity,
      organizer,
      participantProfiles
    });
  } catch (err) {
    console.error('Fetch activity details error:', err);
    res.status(500).json({ error: 'Failed to retrieve activity details' });
  }
});

// CREATE ACTIVITY (NGOs, Leaders, and Admins only)
router.post('/', authenticate, authorize(['NGO', 'Community Leader', 'Admin']), async (req, res) => {
  const { title, description, date, location, category, maxParticipants = 20, treesPlanted = 0, teachingHours = 0 } = req.body;

  if (!title || !description || !date || !location || !category) {
    return res.status(400).json({ error: 'Title, description, date, location, and category are required' });
  }

  try {
    const newActivity = {
      title,
      description,
      date,
      location,
      organizerId: req.user.uid,
      category,
      participants: [],
      maxParticipants: Number(maxParticipants),
      status: 'upcoming',
      treesPlanted: Number(treesPlanted),
      teachingHours: Number(teachingHours)
    };

    const savedActivity = await dbApi.addDocument('activities', newActivity);

    // Notify organizers
    await dbApi.addDocument('notifications', {
      recipientId: req.user.uid,
      title: 'Activity Created! 🚀',
      message: `Your activity '${title}' has been successfully scheduled for ${date}.`,
      type: 'new_event',
      read: false,
      createdAt: new Date().toISOString()
    });

    res.status(201).json(savedActivity);
  } catch (err) {
    console.error('Create activity error:', err);
    res.status(500).json({ error: 'Failed to create activity' });
  }
});

// JOIN ACTIVITY
router.post('/:id/join', authenticate, async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.status === 'completed') {
      return res.status(400).json({ error: 'Cannot join an activity that has already completed' });
    }

    if (activity.participants.includes(req.user.uid)) {
      return res.status(400).json({ error: 'Already registered for this activity' });
    }

    if (activity.participants.length >= activity.maxParticipants) {
      return res.status(400).json({ error: 'Activity is full' });
    }

    const updatedParticipants = [...activity.participants, req.user.uid];

    await dbApi.updateDocument('activities', req.params.id, {
      participants: updatedParticipants
    });

    // Create participation log
    await dbApi.addDocument('participations', {
      userId: req.user.uid,
      activityId: req.params.id,
      status: 'joined',
      hoursLogged: 0,
      feedback: ''
    });

    res.json({ message: 'Registered for activity successfully', participants: updatedParticipants });
  } catch (err) {
    console.error('Join activity error:', err);
    res.status(500).json({ error: 'Failed to register for activity' });
  }
});

// COMPLETE ACTIVITY & GAMIFICATION REWARDS (NGO / Organizer / Admin only)
router.post('/:id/complete', authenticate, async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    // Ensure the requester is the organizer or an Admin
    if (activity.organizerId !== req.user.uid && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Unauthorized: Only the activity organizer can mark it completed' });
    }

    if (activity.status === 'completed') {
      return res.status(400).json({ error: 'Activity is already completed' });
    }

    // 1. Update activity status
    await dbApi.updateDocument('activities', req.params.id, { status: 'completed' });

    // 2. Process gamification and stats updates for all participants
    const participants = activity.participants || [];
    const loggedHours = 4; // Flat 4 hours per event for standard volunteer work
    
    // Load all users to modify profiles in batch
    for (const pUid of participants) {
      const uProfile = await dbApi.getDocument('users', pUid);
      if (!uProfile) continue;

      const newHours = (uProfile.volunteerHours || 0) + loggedHours;
      
      // Calculate new score: Hours * 10 + 20 points per completed activity
      const activityPoints = 20;
      const hourPoints = loggedHours * 10;
      const newScore = (uProfile.impactScore || 0) + activityPoints + hourPoints;

      // Update Participation logs
      const pLogs = await dbApi.queryCollection('participations', p => p.userId === pUid && p.activityId === req.params.id);
      if (pLogs.length > 0) {
        await dbApi.updateDocument('participations', pLogs[0].id, {
          status: 'completed',
          hoursLogged: loggedHours
        });
      }

      // Check Badges & Achievements
      const currentBadges = uProfile.badges || [];
      const newBadges = [...currentBadges];

      // Badge checks
      if (newHours >= 12 && !newBadges.includes('Volunteer Hero')) {
        newBadges.push('Volunteer Hero');
      }
      if (newHours >= 50 && !newBadges.includes('Impact Leader')) {
        newBadges.push('Impact Leader');
      }
      if (activity.category === 'Tree Plantation' && !newBadges.includes('Green Champion')) {
        newBadges.push('Green Champion');
      }
      if (activity.category === 'Teaching Children' && !newBadges.includes('Education Mentor')) {
        newBadges.push('Education Mentor');
      }
      if (newHours >= 20 && !newBadges.includes('Consistency Star')) {
        newBadges.push('Consistency Star');
      }

      // Determine Ranks
      // Bronze: < 100, Silver: 100-300, Gold: 301-600, Platinum: 601+
      let rank = 'Bronze';
      if (newScore >= 600) rank = 'Platinum';
      else if (newScore >= 300) rank = 'Gold';
      else if (newScore >= 100) rank = 'Silver';

      // Update user
      await dbApi.updateDocument('users', pUid, {
        volunteerHours: newHours,
        impactScore: newScore,
        badges: newBadges,
        rank: rank
      });

      // Send unlock/achievement notifications
      if (newBadges.length > currentBadges.length) {
        const added = newBadges.filter(x => !currentBadges.includes(x));
        for (const badgeName of added) {
          await dbApi.addDocument('notifications', {
            recipientId: pUid,
            title: 'Badge Unlocked! 🏆',
            message: `Congratulations! You have unlocked the '${badgeName}' badge.`,
            type: 'achievement',
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }

      await dbApi.addDocument('notifications', {
        recipientId: pUid,
        title: 'Activity Completed! 🌟',
        message: `Your participation in '${activity.title}' has been approved. Logged ${loggedHours} hours.`,
        type: 'achievement',
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    res.json({ message: 'Activity completed and volunteer impact credentials updated successfully!' });
  } catch (err) {
    console.error('Complete activity error:', err);
    res.status(500).json({ error: 'Failed to complete activity' });
  }
});

module.exports = router;
