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
};

const getActivityById = async (req, res) => {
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
};

const createActivity = async (req, res) => {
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
    maxParticipants,
    status,
    treesPlanted,
    teachingHours,
    communityId: req.body.communityId || null,
  };

  const created = await dbApi.addDocument('activities', activity);
  return res.status(201).json(created);
};

const joinActivity = async (req, res) => {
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
};

const completeActivity = async (req, res) => {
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

  const updatedParticipants = activity.participants || [];

  const updatedUsers = users.map((user) => {
    if (!updatedParticipants.includes(user.uid)) return user;
    const hours = completedHours;
    return {
      ...user,
      volunteerHours: (user.volunteerHours || 0) + hours,
      impactScore: (user.impactScore || 0) + Math.round(hours * 10)
    };
  });

  const newParticipations = updatedParticipants
    .filter((uid) => !participations.some((p) => p.userId === uid && p.activityId === activity.id))
    .map((uid) => ({
      id: `part-${Date.now()}-${uid}`,
      userId: uid,
      activityId: activity.id,
      status: 'completed',
      hoursLogged: completedHours,
      feedback: 'Contributed to a completed activity.'
    }));

  for (const user of updatedUsers) {
    await dbApi.updateDocument('users', user.uid, user);
  }

  for (const participation of newParticipations) {
    await dbApi.addDocument('participations', participation);
  }

  const updatedActivity = await dbApi.updateDocument('activities', activity.id, { status: 'completed' });
  return res.json({
    ...updatedActivity,
    message: 'Activity marked completed and volunteer records updated'
  });
};

const getRecommendations = async (req, res) => {
  const activities = await dbApi.getCollection('activities');
  const users = await dbApi.getCollection('users');
  const profile = req.user;
  const joined = profile ? profile.interests || [] : [];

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
};

module.exports = {
  listActivities,
  getActivityById,
  createActivity,
  joinActivity,
  completeActivity,
  getRecommendations
};
