const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const { authenticate } = require('../middlewares/auth');
const AppError = require('../utils/AppError');

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

/**
 * GET /api/user/dashboard
 * Returns aggregated dashboard data for the authenticated user.
 */
router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const [allActivities, allCommunities, allParticipations] = await Promise.all([
      dbApi.getCollection('activities'),
      dbApi.getCollection('communities'),
      dbApi.getCollection('participations'),
    ]);

    const userId = req.user.uid;
    const userActivities = allActivities.filter((a) => (a.participants || []).includes(userId));
    const userCommunities = allCommunities.filter((c) => (c.members || []).includes(userId));
    const userParticipations = allParticipations.filter((p) => p.userId === userId);

    const upcoming = userActivities.filter((a) => a.status === 'upcoming');
    const completed = userActivities.filter((a) => a.status === 'completed');

    const totalHours = userParticipations.reduce((sum, p) => sum + (p.hoursLogged || 0), 0);
    const impactScore = completed.reduce((sum, a) => {
      return sum + (a.treesPlanted || 0) * 3 + (a.teachingHours || 0) * 5;
    }, 0);

    // Monthly aggregation for charts
    const monthlyData = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthLabel = months[d.getMonth()];
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      
      const monthActivities = userParticipations.filter((p) => {
        const act = allActivities.find((a) => a.id === p.activityId);
        return act && act.createdAt && act.createdAt.startsWith(monthStr);
      });

      monthlyData.unshift({
        name: monthLabel,
        hours: monthActivities.reduce((s, p) => s + (p.hoursLogged || 0), 0),
        activities: monthActivities.length,
      });
    }

    return res.json({
      stats: {
        hours: req.user.volunteerHours || totalHours,
        activitiesJoined: userActivities.length,
        activitiesCompleted: completed.length,
        communitiesJoined: userCommunities.length,
        impactScore: req.user.impactScore || impactScore,
      },
      upcomingEvents: upcoming.slice(0, 5),
      communities: userCommunities.slice(0, 4),
      recentActivity: completed.slice(-5).reverse(),
      monthlyData,
    });
  } catch (err) {
    next(AppError.internal('Failed to load dashboard data'));
  }
});

/**
 * GET /api/user/communities
 * Returns communities the authenticated user has joined.
 */
router.get('/communities', authenticate, async (req, res, next) => {
  try {
    const communities = await dbApi.getCollection('communities');
    const userCommunities = communities.filter((c) => (c.members || []).includes(req.user.uid));
    return res.json(userCommunities);
  } catch (err) {
    next(AppError.internal('Failed to load communities'));
  }
});

/**
 * GET /api/user/activities
 * Returns activities the authenticated user has joined.
 */
router.get('/activities', authenticate, async (req, res, next) => {
  try {
    const activities = await dbApi.getCollection('activities');
    const userActivities = activities.filter((a) => (a.participants || []).includes(req.user.uid));
    return res.json(userActivities);
  } catch (err) {
    next(AppError.internal('Failed to load activities'));
  }
});

/**
 * GET /api/user/history
 * Returns volunteer history with participation details.
 */
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const [participations, activities, users] = await Promise.all([
      dbApi.getCollection('participations'),
      dbApi.getCollection('activities'),
      dbApi.getCollection('users'),
    ]);

    const userParticipations = participations.filter((p) => p.userId === req.user.uid);

    const history = userParticipations.map((p) => {
      const activity = activities.find((a) => a.id === p.activityId);
      const organizer = activity ? users.find((u) => u.uid === activity.organizerId) : null;
      return {
        ...p,
        activity: activity ? {
          id: activity.id,
          title: activity.title,
          date: activity.date,
          category: activity.category,
          location: activity.location,
        } : null,
        organizer: sanitizeUser(organizer),
      };
    }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return res.json(history);
  } catch (err) {
    next(AppError.internal('Failed to load history'));
  }
});

/**
 * GET /api/user/stats
 * Returns public impact stats for a specific user.
 */
router.get('/stats/:uid', async (req, res, next) => {
  try {
    const user = await dbApi.getDocument('users', req.params.uid);
    if (!user) return next(AppError.notFound('User not found'));

    const [participations, activities] = await Promise.all([
      dbApi.getCollection('participations'),
      dbApi.getCollection('activities'),
    ]);

    const userParticipations = participations.filter((p) => p.userId === req.params.uid);
    const completedActivities = activities.filter((a) => 
      (a.participants || []).includes(req.params.uid) && a.status === 'completed'
    );

    return res.json({
      user: sanitizeUser(user),
      stats: {
        volunteerHours: userParticipations.reduce((s, p) => s + (p.hoursLogged || 0), 0),
        impactScore: user.impactScore || 0,
        activitiesCompleted: completedActivities.length,
        rank: user.rank || 'Bronze',
        badges: user.badges || [],
      },
    });
  } catch (err) {
    next(AppError.internal('Failed to load user stats'));
  }
});

module.exports = router;

