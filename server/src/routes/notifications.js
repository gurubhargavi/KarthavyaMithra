const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json([]);
});

router.put('/read', (req, res) => {
  res.json({ message: 'all marked read (stub)' });
});

router.put('/:id/read', (req, res) => {
  res.json({ message: `notification ${req.params.id} marked read (stub)` });
});

module.exports = router;
