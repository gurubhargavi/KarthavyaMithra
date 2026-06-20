const express = require('express');
const router = express.Router();
const dbApi = require('../config/db');

// GET LEADERBOARDS (VOLUNTEERS, COMMUNITIES, NGOS)
router.get('/', async (req, res) => {
  try {
    const allUsers = await dbApi.getCollection('users');
    const allCommunities = await dbApi.getCollection('communities');

    // 1. Top Volunteers (regular users and community leaders sorted by impact score)
    const topVolunteers = allUsers
      .filter(u => u.role === 'User' || u.role === 'Community Leader')
      .map(u => {
        const item = { ...u };
        delete item.passwordHash;
        return item;
      })
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 10);

    // 2. Top Communities (sorted by members count)
    const topCommunities = allCommunities
      .sort((a, b) => b.membersCount - a.membersCount)
      .slice(0, 10);

    // 3. Top NGOs (sorted by impact score)
    const topNGOs = allUsers
      .filter(u => u.role === 'NGO')
      .map(u => {
        const item = { ...u };
        delete item.passwordHash;
        return item;
      })
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 10);

    res.json({
      volunteers: topVolunteers,
      communities: topCommunities,
      ngos: topNGOs
    });
  } catch (err) {
    console.error('Leaderboard calculation error:', err);
    res.status(500).json({ error: 'Failed to compile leaderboards' });
  }
});

module.exports = router;
