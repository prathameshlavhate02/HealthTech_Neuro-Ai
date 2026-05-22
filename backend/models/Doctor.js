const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  specialization: {
    type: String,
    required: [true, 'Please add a specialization']
  },
  experience: {
    type: Number,
    required: [true, 'Please add experience in years']
  },
  hospital: {
    type: String,
    required: [true, 'Please add hospital name']
  },
  fees: {
    type: Number,
    required: [true, 'Please add consultation fees']
  },
  availability: {
    type: [String], // e.g. ["Monday 9:00 AM - 1:00 PM", "Wednesday 2:00 PM - 6:00 PM"]
    required: true
  },
  ratings: {
    type: Number,
    default: 4.5
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Doctor', DoctorSchema);
