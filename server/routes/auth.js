const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dbApi = require('../config/db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

// REGISTER (Supports Mock JWT Flow, and Syncing Firebase User Profiles)
router.post('/register', async (req, res) => {
  const { email, password, name, role = 'User', avatar, bio, skills = [], interests = [] } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required' });
  }

  try {
    const users = await dbApi.getCollection('users');
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const uid = `usr-${Date.now()}`;
    let passwordHash = '';
    
    if (password) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(password, salt);
    }

    const newUser = {
      uid,
      email: email.toLowerCase(),
      passwordHash,
      name,
      role, // User, Community Leader, NGO, Admin
      avatar: avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(name)}`,
      bio: bio || 'Welcome to my KartavyaMithra profile!',
      skills,
      interests,
      rank: 'Bronze',
      badges: [],
      impactScore: 0,
      volunteerHours: 0
    };

    // Save user document
    await dbApi.setDocument('users', uid, newUser);

    // Create a mock token
    const token = jwt.sign({ uid: newUser.uid, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password hash from response
    delete newUser.passwordHash;

    res.status(201).json({ token, user: newUser });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// LOGIN (Used for Mock Auth Flow)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const users = await dbApi.getCollection('users');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Sign JWT
    const token = jwt.sign({ uid: user.uid, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const userResponse = { ...user };
    delete userResponse.passwordHash;

    res.json({ token, user: userResponse });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// FIREBASE SYNC (Syncs Google Auth or direct Firebase logins to DB)
router.post('/sync', async (req, res) => {
  const { uid, email, name, avatar } = req.body;

  if (!uid || !email) {
    return res.status(400).json({ error: 'UID and email are required for sync' });
  }

  try {
    let user = await dbApi.getDocument('users', uid);
    
    if (!user) {
      // Create new profile for external auth provider login
      user = {
        uid,
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
        role: 'User',
        avatar: avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(uid)}`,
        bio: 'Welcome to my KartavyaMithra profile!',
        skills: [],
        interests: [],
        rank: 'Bronze',
        badges: [],
        impactScore: 0,
        volunteerHours: 0
      };
      await dbApi.setDocument('users', uid, user);
    }

    res.json({ user });
  } catch (err) {
    console.error('Profile sync error:', err);
    res.status(500).json({ error: 'Failed to sync profile' });
  }
});

// GET CURRENT USER PROFILE
router.get('/profile', authenticate, async (req, res) => {
  res.json({ user: req.user });
});

// UPDATE PROFILE
router.put('/profile', authenticate, async (req, res) => {
  const { name, bio, skills, interests, avatar } = req.body;

  try {
    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (skills) updateData.skills = skills;
    if (interests) updateData.interests = interests;
    if (avatar) updateData.avatar = avatar;

    const updatedUser = await dbApi.updateDocument('users', req.user.uid, updateData);
    delete updatedUser.passwordHash;

    res.json({ user: updatedUser });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
