const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const users = await dbApi.getCollection('users');
    const communities = await dbApi.getCollection('communities');

    const sanitize = (u) => {
      const { passwordHash, ...safe } = u;
      return safe;
    };

    const volunteers = users
      .filter(u => u.role !== 'NGO')
      .sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))
      .slice(0, 10)
      .map(sanitize);

    const ngos = users
      .filter(u => u.role === 'NGO')
      .sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))
      .map(sanitize);

    const communitiesRanked = communities
      .sort((a, b) => (b.membersCount || 0) - (a.membersCount || 0))
      .slice(0, 10);

    return res.json({ volunteers, communities: communitiesRanked, ngos });
  } catch (err) {
    console.error('leaderboard error:', err.message);
    return res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

module.exports = router;
