
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  oppId: { type: String, required: true },
  applicant: { type: String, required: true },
  email: { type: String, required: true },
  mine: { type: Boolean, default: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  appliedAt: { type: String, required: true },
  message: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
