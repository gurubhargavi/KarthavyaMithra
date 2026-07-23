const mongoose = require('mongoose');

const participationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  activityId: { type: String, required: true },
  status: { type: String, default: 'completed' },
  hoursLogged: { type: Number, default: 0 },
  feedback: { type: String, default: '' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Participation', participationSchema);
