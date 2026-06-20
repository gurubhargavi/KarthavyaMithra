const express = require('express');
const router = express.Router();

router.get('/dashboard-stats', (req, res) => {
  res.json({ message: 'ngo route stub: dashboard stats' });
});

router.get('/volunteers', (req, res) => {
  res.json([]);
});

router.post('/approve-volunteer', (req, res) => {
  res.json({ message: 'volunteer approved (stub)' });
});

module.exports = router;
