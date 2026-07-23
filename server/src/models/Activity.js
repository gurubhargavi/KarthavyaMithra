const mongoose = require('mongoose');

const activityMessageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, default: '' },
  userAvatar: { type: String, default: '' },
  content: { type: String, required: true },
  createdAt: { type: String, required: true }
});

const activitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  date: { type: String, required: true },
  location: { type: String, required: true },
  organizerId: { type: String, required: true },
  category: { type: String, required: true },
  participants: { type: [String], default: [] },
  maxParticipants: { type: Number, required: true },
  status: { type: String, enum: ['upcoming', 'completed'], default: 'upcoming' },
  treesPlanted: { type: Number, default: 0 },
  teachingHours: { type: Number, default: 0 },
  communityId: { type: String, default: null },
  messages: { type: [activityMessageSchema], default: [] }
}, {
  timestamps: true
});

module.exports = mongoose.model('Activity', activitySchema);
