const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: { type: String, default: '' },
  requirement: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },

  // AI classification (bonus)
  aiCategory: { type: String, default: '' },
  aiPriority: { type: String, default: '' },

  // Email tracking
  emailSent: { type: Boolean, default: false },
  emailSentAt: { type: Date },
  trackingId: { type: String, unique: true },

  // Open tracking
  emailOpened: { type: Boolean, default: false },
  emailOpenedAt: { type: Date },
  openCount: { type: Number, default: 0 },

  // Link click tracking
  linkClicked: { type: Boolean, default: false },
  linkClickedAt: { type: Date },
  clickCount: { type: Number, default: 0 },
});

module.exports = mongoose.model('Lead', leadSchema);
