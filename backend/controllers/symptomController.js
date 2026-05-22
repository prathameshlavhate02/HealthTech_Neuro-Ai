const { runDiagnosis } = require('../utils/diagnosisEngine');
const Report = require('../models/Report');
const MedicalHistory = require('../models/MedicalHistory');
const MockDB = require('../config/mockDb');

// @desc    Run symptom analysis & save report
// @route   POST /api/symptom/check
// @access  Private (Patient)
const checkSymptoms = async (req, res) => {
  const { symptoms, body_part, age, gender, duration } = req.body;
  const patientId = req.user._id;
  const patientName = req.user.name;

  try {
    // Run rule-based diagnostic engine
    const analysisResult = await runDiagnosis({
      symptoms,
      body_part,
      age: parseInt(age),
      gender,
      duration: parseInt(duration)
    });

    const reportData = {
      patient: patientId,
      patientName,
      symptoms,
      bodyPart: body_part,
      age: parseInt(age),
      gender,
      duration: parseInt(duration),
      diagnoses: analysisResult.diagnoses,
      maxSeverity: analysisResult.max_severity,
      isEmergency: analysisResult.is_emergency,
      recommendations: analysisResult.recommendations
    };

    let report;
    if (global.dbFallback) {
      report = MockDB.create('reports', reportData);

      // Fetch or create medical history in MockDB
      let medHistory = MockDB.findOne('medicalHistory', { patient: patientId });
      if (!medHistory) {
        medHistory = MockDB.create('medicalHistory', {
          patient: patientId,
          allergies: [],
          conditions: [],
          medications: [],
          notes: ''
        });
      }

      // Add top diagnosis to conditions if probability is high (>60%)
      const topDiag = reportData.diagnoses[0];
      if (topDiag && topDiag.probability > 60.0 && !medHistory.conditions.includes(topDiag.disease)) {
        const updatedConditions = [...medHistory.conditions, topDiag.disease];
        MockDB.findByIdAndUpdate('medicalHistory', medHistory._id, {
          conditions: updatedConditions,
          updatedAt: new Date().toISOString()
        });
      }
    } else {
      report = await Report.create(reportData);

      // Find or create medical history
      let medHistory = await MedicalHistory.findOne({ patient: patientId });
      if (!medHistory) {
        medHistory = await MedicalHistory.create({ patient: patientId });
      }

      // Add top diagnosis to conditions if probability is high (>60%)
      const topDiag = reportData.diagnoses[0];
      if (topDiag && topDiag.probability > 60.0 && !medHistory.conditions.includes(topDiag.disease)) {
        medHistory.conditions.push(topDiag.disease);
        medHistory.updatedAt = Date.now();
        await medHistory.save();
      }
    }

    res.status(200).json({
      success: true,
      report,
      analysis: analysisResult
    });
  } catch (err) {
    console.error('Error checking symptoms:', err);
    res.status(500).json({ success: false, message: 'Diagnosis failed', error: err.message });
  }
};

const getSymptomsList = (req, res) => {
  try {
    const path = require('path');
    const fs = require('fs');
    const filePath = path.join(__dirname, '../data/symptoms.json');
    const rawData = fs.readFileSync(filePath, 'utf8');
    const symptoms = JSON.parse(rawData);
    res.status(200).json({
      success: true,
      symptoms
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve symptoms', error: err.message });
  }
};

module.exports = {
  checkSymptoms,
  getSymptomsList
};
