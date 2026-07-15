const mongoose = require('mongoose');

const CATEGORY_LIST = ['Family', 'Friends', 'Office', 'College', 'Emergency'];

const ContactSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, default: '' },
  category: { type: String, enum: CATEGORY_LIST, required: true },
  favourite: { type: Boolean, default: false },
  photo: { type: String, default: '' },
}, {
  timestamps: true,
});

ContactSchema.index({ user: 1, email: 1 }, { unique: true, partialFilterExpression: { email: { $type: 'string' } } });
ContactSchema.index({ user: 1, phone: 1 }, { unique: true, partialFilterExpression: { phone: { $type: 'string' } } });

module.exports = mongoose.model('Contact', ContactSchema);
