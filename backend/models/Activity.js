const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact' },
  action: { type: String, required: true },
  details: { type: String, default: '' },
}, {
  timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('Activity', ActivitySchema);
