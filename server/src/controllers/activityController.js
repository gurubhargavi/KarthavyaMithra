const dbApi = require('../config/db');

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const getUserProfiles = (users, ids) => {
  return users
    .filter((user) => ids.includes(user.uid))
    .map((user) => sanitizeUser(user));
};

const listActivities = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    const activities = await dbApi.getCollection('activities');
    const users = await dbApi.getCollection('users');

    const normalizedSearch = search ? search.toLowerCase() : '';
    const filtered = activities
      .filter((activity) => {
        if (category && activity.category !== category) return false;
        if (status && activity.status !== status) return false;
        if (normalizedSearch) {
          const subject = `${activity.title} ${activity.description} ${activity.location} ${activity.category}`.toLowerCase();
          return subject.includes(normalizedSearch);
        }
        return true;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((activity) => ({
        ...activity,
        participants: activity.participants || [],
        organizer: sanitizeUser(users.find((u) => u.uid === activity.organizerId)),
        participantProfiles: getUserProfiles(users, activity.participants || [])
      }));

    return res.json(filtered);
  } catch (err) {
    console.error('listActivities error:', err.message);
    return res.status(500).json({ error: 'Failed to load activities' });
  }
};

const getActivityById = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    const users = await dbApi.getCollection('users');
    const organizer = users.find((u) => u.uid === activity.organizerId);

    return res.json({
      ...activity,
      participants: activity.participants || [],
      organizer: sanitizeUser(organizer),
      participantProfiles: getUserProfiles(users, activity.participants || [])
    });
  } catch (err) {
    console.error('getActivityById error:', err.message);
    return res.status(500).json({ error: 'Failed to load activity' });
  }
};

const createActivity = async (req, res) => {
  try {
    const { title, description, date, location, category, maxParticipants, treesPlanted = 0, teachingHours = 0 } = req.body;

    if (!title || !description || !date || !location || !category || !maxParticipants) {
      return res.status(400).json({ error: 'Missing required activity fields' });
    }

    const status = new Date(date) < new Date() ? 'completed' : 'upcoming';
    const activity = {
      id: `activity-${Date.now()}`,
      title,
      description,
      date,
      location,
      organizerId: req.user.uid,
      category,
      participants: [],
      maxParticipants: Number(maxParticipants),
      status,
      treesPlanted: Number(treesPlanted),
      teachingHours: Number(teachingHours),
      communityId: req.body.communityId || null,
    };

    const created = await dbApi.addDocument('activities', activity);
    return res.status(201).json(created);
  } catch (err) {
    console.error('createActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to create activity' });
  }
};

const joinActivity = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.status === 'completed') {
      return res.status(400).json({ error: 'Cannot join a completed activity' });
    }

    const participants = activity.participants || [];
    if (participants.includes(req.user.uid)) {
      return res.status(400).json({ error: 'Already joined' });
    }

    if (participants.length >= activity.maxParticipants) {
      return res.status(400).json({ error: 'Activity is full' });
    }

    participants.push(req.user.uid);
    const updated = await dbApi.updateDocument('activities', activity.id, { participants });
    return res.json(updated);
  } catch (err) {
    console.error('joinActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to join activity' });
  }
};

const leaveActivity = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    if (activity.status === 'completed') {
      return res.status(400).json({ error: 'Cannot leave a completed activity' });
    }
    const participants = Array.isArray(activity.participants) ? activity.participants : [];
    if (!participants.includes(req.user.uid)) {
      return res.status(400).json({ error: 'You have not joined this activity' });
    }
    const updated = await dbApi.updateDocument('activities', activity.id, {
      participants: participants.filter((uid) => uid !== req.user.uid),
    });
    return res.json(updated);
  } catch (err) {
    console.error('leaveActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to leave activity' });
  }
};

const completeActivity = async (req, res) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.status === 'completed') {
      return res.status(400).json({ error: 'Activity is already completed' });
    }

    if (req.user.uid !== activity.organizerId && req.user.role !== 'NGO') {
      return res.status(403).json({ error: 'Only the organizer or an NGO may complete this activity' });
    }

    const users = await dbApi.getCollection('users');
    const participations = await dbApi.getCollection('participations');
    const completedHours = activity.teachingHours || 2;
    const activityParticipants = activity.participants || [];

    // Update volunteer hours and impact scores
    for (const user of users) {
      if (!activityParticipants.includes(user.uid)) continue;
      await dbApi.updateDocument('users', user.uid, {
        volunteerHours: (user.volunteerHours || 0) + completedHours,
        impactScore: (user.impactScore || 0) + Math.round(completedHours * 10)
      });
    }

    // Record participations (skip if already recorded)
    for (const uid of activityParticipants) {
      const alreadyRecorded = participations.some(p => p.userId === uid && p.activityId === activity.id);
      if (!alreadyRecorded) {
        await dbApi.addDocument('participations', {
          id: `part-${Date.now()}-${uid}`,
          userId: uid,
          activityId: activity.id,
          status: 'completed',
          hoursLogged: completedHours,
          feedback: 'Contributed to a completed activity.'
        });
      }
    }

    const updatedActivity = await dbApi.updateDocument('activities', activity.id, { status: 'completed' });
    return res.json({
      ...updatedActivity,
      message: 'Activity marked completed and volunteer records updated'
    });
  } catch (err) {
    console.error('completeActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to complete activity' });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const activities = await dbApi.getCollection('activities');
    const users = await dbApi.getCollection('users');
    const profile = req.user;

    const scores = activities.map((activity) => {
      let score = 0;
      if (profile && profile.interests && profile.interests.includes(activity.category)) {
        score += 10;
      }
      if (activity.status === 'upcoming') score += 5;
      if (activity.participants && activity.participants.includes(profile.uid)) score -= 100;
      return { activity, score };
    });

    const recommended = scores
      .filter((item) => item.activity.status === 'upcoming')
      .sort((a, b) => b.score - a.score || new Date(a.activity.date) - new Date(b.activity.date))
      .slice(0, 6)
      .map((item) => ({
        ...item.activity,
        organizer: sanitizeUser(users.find((u) => u.uid === item.activity.organizerId))
      }));

    return res.json(recommended);
  } catch (err) {
    console.error('getRecommendations error:', err.message);
    return res.status(500).json({ error: 'Failed to load recommendations' });
  }
};

/**
 * updateActivity — PUT /:id
 * Updates activity details. Only organizer or admin can update.
 */
const updateActivity = async (req, res, next) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.organizerId !== req.user.uid && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to update this activity' });
    }

    const { title, description, date, location, category, maxParticipants, treesPlanted, teachingHours } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (date !== undefined) updates.date = date;
    if (location !== undefined) updates.location = location;
    if (category !== undefined) updates.category = category;
    if (maxParticipants !== undefined) updates.maxParticipants = Number(maxParticipants);
    if (treesPlanted !== undefined) updates.treesPlanted = Number(treesPlanted);
    if (teachingHours !== undefined) updates.teachingHours = Number(teachingHours);

    const updated = await dbApi.updateDocument('activities', activity.id, updates);
    return res.json(updated);
  } catch (err) {
    console.error('updateActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to update activity' });
  }
};

/**
 * deleteActivity — DELETE /:id
 * Deletes an activity. Only organizer or admin can delete.
 */
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await dbApi.getDocument('activities', req.params.id);
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    if (activity.organizerId !== req.user.uid && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Not authorized to delete this activity' });
    }

    await dbApi.deleteDocument('activities', activity.id);
    return res.json({ message: 'Activity deleted successfully' });
  } catch (err) {
    console.error('deleteActivity error:', err.message);
    return res.status(500).json({ error: 'Failed to delete activity' });
  }
};

module.exports = {
  listActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  joinActivity,
  leaveActivity,
  completeActivity,
  getRecommendations
};
