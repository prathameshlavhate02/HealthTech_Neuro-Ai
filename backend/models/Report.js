const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  symptoms: {
    type: [String],
    required: true
  },
  bodyPart: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in days
    required: true
  },
  diagnoses: [
    {
      disease: String,
      probability: Number,
      severity: String,
      precautions: [String],
      specialist: String,
      is_emergency: Boolean
    }
  ],
  maxSeverity: {
    type: String,
    required: true
  },
  isEmergency: {
    type: Boolean,
    required: true
  },
  recommendations: {
    type: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', ReportSchema);
