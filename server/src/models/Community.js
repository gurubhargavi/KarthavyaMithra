const mongoose = require('mongoose');

const discussionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, default: '' },
  userAvatar: { type: String, default: '' },
  content: { type: String, required: true },
  createdAt: { type: String, required: true }
});

const communitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  bannerUrl: { type: String, default: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=900' },
  createdBy: { type: String, required: true },
  membersCount: { type: Number, default: 1 },
  members: { type: [String], default: [] },
  leaders: { type: [String], default: [] },
  discussions: { type: [discussionSchema], default: [] },
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('Community', communitySchema);
