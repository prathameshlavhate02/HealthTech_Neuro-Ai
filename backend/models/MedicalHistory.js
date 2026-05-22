const mongoose = require('mongoose');

const MedicalHistorySchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  allergies: {
    type: [String],
    default: []
  },
  conditions: {
    type: [String],
    default: []
  },
  medications: {
    type: [String],
    default: []
  },
  notes: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MedicalHistory', MedicalHistorySchema);
