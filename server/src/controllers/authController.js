const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dbApi = require('../config/db');
const { JWT_SECRET } = require('../middlewares/auth');

const buildToken = (user) => {
  return jwt.sign({ uid: user.uid }, JWT_SECRET, { expiresIn: '7d' });
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const {
    passwordHash,
    ...safeUser
  } = user;
  return safeUser;
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = await dbApi.getCollection('users');
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = buildToken(user);
  return res.json({ token, user: sanitizeUser(user) });
};

const register = async (req, res) => {
  const { name, email, password, role = 'User', skills = [], interests = [], bio = '', avatar } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const users = await dbApi.getCollection('users');
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const uid = `user-${Date.now()}`;
  const newUser = {
    uid,
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    avatar: avatar || `https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=150`,
    bio: bio || (role === 'NGO'
      ? 'Partner NGO dedicated to community transformation.'
      : 'Dedicated volunteer interested in making a real difference.'),
    skills: Array.isArray(skills) ? skills : [],
    interests: Array.isArray(interests) ? interests : [],
    rank: role === 'NGO' ? 'Platinum' : 'Silver',
    badges: [],
    impactScore: 0,
    volunteerHours: 0
  };

  await dbApi.addDocument('users', newUser);
  const token = buildToken(newUser);
  return res.status(201).json({ token, user: sanitizeUser(newUser) });
};

const sync = async (req, res) => {
  const { email, name, role = 'User', avatar, bio } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required for sync' });
  }

  const users = await dbApi.getCollection('users');
  let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    const uid = `user-${Date.now()}`;
    user = {
      uid,
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(`${Date.now()}-${Math.random()}`, 10),
      role,
      avatar: avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: bio || 'Volunteering enthusiast signed up via social auth',
      skills: [],
      interests: [],
      rank: 'Silver',
      badges: [],
      impactScore: 0,
      volunteerHours: 0
    };
    await dbApi.addDocument('users', user);
  }

  const token = buildToken(user);
  return res.json({ token, user: sanitizeUser(user) });
};

const getProfile = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};

const updateProfile = async (req, res) => {
  const updates = {};
  const { name, bio, avatar, skills, interests, password } = req.body;

  if (name) updates.name = name;
  if (bio) updates.bio = bio;
  if (avatar) updates.avatar = avatar;
  if (skills) updates.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()).filter(Boolean);
  if (interests) updates.interests = Array.isArray(interests) ? interests : interests.split(',').map(i => i.trim()).filter(Boolean);
  if (password) {
    updates.passwordHash = await bcrypt.hash(password, 10);
  }

  const updatedUser = await dbApi.updateDocument('users', req.user.uid, updates);
  return res.json({ user: sanitizeUser(updatedUser) });
};

module.exports = {
  login,
  register,
  sync,
  getProfile,
  updateProfile
};