const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ volunteers: [], communities: [], ngos: [] });
});

module.exports = router;
