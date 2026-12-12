
const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  org: { type: String, required: true },
  cause: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [String],
  skills: [String],
  date: { type: String, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  remote: { type: Boolean, default: false },
  commitment: { type: String, required: true },
  hours: { type: Number, required: true },
  capacity: { type: Number, required: true },
  filled: { type: Number, default: 0 },
  image: { type: String, default: '' },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Opportunity', opportunitySchema);
