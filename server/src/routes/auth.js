const dbApi = require('../config/db');
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/sync', authController.sync);
router.post('/logout', authenticate, authController.logout);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

router.get('/debug/users', async (req, res) => {
  try {
    const users = await dbApi.getCollection('users');

    res.json(
      users.map(user => ({
        uid: user.uid,
        name: user.name,
        email: user.email,
        role: user.role,
        interests: user.interests
      }))
    );
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

module.exports = router;
