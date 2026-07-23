const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');
const AppError = require('../utils/AppError');

/**
 * GET /api/impact/stats
 * Returns global impact statistics (public endpoint)
 */
router.get('/stats', async (req, res, next) => {
  try {
    const [activities, users, participations, communities] = await Promise.all([
      dbApi.getCollection('activities'),
      dbApi.getCollection('users'),
      dbApi.getCollection('participations'),
      dbApi.getCollection('communities'),
    ]);

    const completedActivities = activities.filter((a) => a.status === 'completed');
    const upcomingActivities = activities.filter((a) => a.status === 'upcoming');

    const totalVolunteerHours = participations.reduce((sum, p) => sum + (p.hoursLogged || 0), 0);
    const totalImpactScore = users.reduce((sum, u) => sum + (u.impactScore || 0), 0);
    const totalTreesPlanted = completedActivities.reduce((sum, a) => sum + (a.treesPlanted || 0), 0);
    const totalTeachingHours = completedActivities.reduce((sum, a) => sum + (a.teachingHours || 0), 0);
    const totalVolunteers = users.filter((u) => u.role !== 'NGO').length;
    const totalNGOs = users.filter((u) => u.role === 'NGO').length;
    const uniqueParticipants = new Set();
    participations.forEach((p) => uniqueParticipants.add(p.userId));

    return res.json({
      totalVolunteers,
      totalNGOs,
      totalActivities: activities.length,
      completedActivities: completedActivities.length,
      upcomingActivities: upcomingActivities.length,
      totalCommunities: communities.length,
      totalVolunteerHours,
      totalImpactScore,
      totalTreesPlanted,
      totalTeachingHours,
      uniqueParticipants: uniqueParticipants.size,
      totalMembers: users.length,
    });
  } catch (err) {
    next(AppError.internal('Failed to load impact statistics'));
  }
});

/**
 * GET /api/impact/timeline
 * Returns monthly aggregated timeline data for charts (public endpoint)
 */
router.get('/timeline', async (req, res, next) => {
  try {
    const [activities, participations] = await Promise.all([
      dbApi.getCollection('activities'),
      dbApi.getCollection('participations'),
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timeline = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthLabel = months[d.getMonth()];
      const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      const monthActivities = activities.filter((a) => {
        const created = a.createdAt ? new Date(a.createdAt) : null;
        if (!created) return false;
        return `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}` === yearMonth;
      });

      const monthParticipations = participations.filter((p) => {
        const created = p.createdAt ? new Date(p.createdAt) : null;
        if (!created) return false;
        return `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}` === yearMonth;
      });

      const hours = monthParticipations.reduce((s, p) => s + (p.hoursLogged || 0), 0);
      const trees = monthActivities.reduce((s, a) => s + (a.treesPlanted || 0), 0);
      const tutoring = monthActivities.reduce((s, a) => s + (a.teachingHours || 0), 0);

      timeline.push({
        name: monthLabel,
        Hours: hours,
        Trees: trees,
        Tutoring: tutoring,
        Activities: monthActivities.length,
        Volunteers: new Set(monthParticipations.map((p) => p.userId)).size,
      });
    }

    return res.json(timeline);
  } catch (err) {
    next(AppError.internal('Failed to load timeline data'));
  }
});

/**
 * GET /api/impact/leaderboard
 * Returns aggregated leaderboard data with impact scores
 */
router.get('/leaderboard', async (req, res, next) => {
  try {
    const [users, communities] = await Promise.all([
      dbApi.getCollection('users'),
      dbApi.getCollection('communities'),
    ]);

    const sanitize = (u) => {
      const { passwordHash, ...safe } = u;
      return safe;
    };

    const volunteers = users
      .filter((u) => u.role !== 'NGO')
      .sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))
      .slice(0, 20)
      .map(sanitize);

    const ngos = users
      .filter((u) => u.role === 'NGO')
      .sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))
      .map(sanitize);

    const communitiesRanked = communities
      .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0))
      .slice(0, 20)
      .map((c) => ({
        ...c,
        membersCount: c.members?.length || 0,
      }));

    return res.json({ volunteers, communities: communitiesRanked, ngos });
  } catch (err) {
    next(AppError.internal('Failed to load leaderboard'));
  }
});

module.exports = router;

