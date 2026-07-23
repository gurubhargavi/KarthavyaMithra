const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    bio: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: ''
    },
    skills: {
      type: [String],
      default: []
    },
    interests: {
      type: [String],
      default: []
    },
    role: {
      type: String,
      default: 'User' // 'User', 'Community Leader', 'NGO', 'Admin'
    },
    rank: {
      type: String,
      default: 'Silver' // 'Bronze', 'Silver', 'Gold', 'Platinum'
    },
    badges: {
      type: [String],
      default: []
    },
    impactScore: {
      type: Number,
      default: 0
    },
    volunteerHours: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);