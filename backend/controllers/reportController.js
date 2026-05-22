const Report = require('../models/Report');
const MedicalHistory = require('../models/MedicalHistory');
const MockDB = require('../config/mockDb');
const { generatePDFReport } = require('../utils/reportGenerator');

// @desc    Get current user's diagnostic reports
// @route   GET /api/reports
// @access  Private
const getMyReports = async (req, res) => {
  const userId = req.user._id;
  const role = req.user.role;

  try {
    let reports = [];
    if (global.dbFallback) {
      if (role === 'doctor') {
        // Doctors see all reports for patients who booked them (or all for demo simplicity)
        reports = MockDB.find('reports');
      } else {
        reports = MockDB.find('reports', { patient: userId });
      }
    } else {
      if (role === 'doctor') {
        reports = await Report.find().sort({ createdAt: -1 });
      } else {
        reports = await Report.find({ patient: userId }).sort({ createdAt: -1 });
      }
    }

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get patient medical history
// @route   GET /api/reports/history/:patientId
// @access  Private
const getPatientHistory = async (req, res) => {
  const patientId = req.params.patientId || req.user._id;

  try {
    let history;
    if (global.dbFallback) {
      history = MockDB.findOne('medicalHistory', { patient: patientId });
      if (!history) {
        history = MockDB.create('medicalHistory', {
          patient: patientId,
          allergies: [],
          conditions: [],
          medications: [],
          notes: ''
        });
      }
    } else {
      history = await MedicalHistory.findOne({ patient: patientId });
      if (!history) {
        history = await MedicalHistory.create({
          patient: patientId,
          allergies: [],
          conditions: [],
          medications: [],
          notes: ''
        });
      }
    }

    res.status(200).json({
      success: true,
      history
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update medical history notes (Doctor only)
// @route   PUT /api/reports/history/:patientId
// @access  Private (Doctor)
const updatePatientHistory = async (req, res) => {
  const { patientId } = req.params;
  const { allergies, conditions, medications, notes } = req.body;

  try {
    let history;
    if (global.dbFallback) {
      const existing = MockDB.findOne('medicalHistory', { patient: patientId });
      if (!existing) {
        history = MockDB.create('medicalHistory', {
          patient: patientId,
          allergies: allergies || [],
          conditions: conditions || [],
          medications: medications || [],
          notes: notes || ''
        });
      } else {
        history = MockDB.findByIdAndUpdate('medicalHistory', existing._id, {
          allergies: allergies || existing.allergies,
          conditions: conditions || existing.conditions,
          medications: medications || existing.medications,
          notes: notes !== undefined ? notes : existing.notes,
          updatedAt: new Date().toISOString()
        });
      }
    } else {
      history = await MedicalHistory.findOne({ patient: patientId });
      if (!history) {
        history = await MedicalHistory.create({
          patient: patientId,
          allergies: allergies || [],
          conditions: conditions || [],
          medications: medications || [],
          notes: notes || ''
        });
      } else {
        if (allergies) history.allergies = allergies;
        if (conditions) history.conditions = conditions;
        if (medications) history.medications = medications;
        if (notes !== undefined) history.notes = notes;
        history.updatedAt = Date.now();
        await history.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Medical history updated successfully',
      history
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
const getReportById = async (req, res) => {
  const { id } = req.params;

  try {
    let report;
    if (global.dbFallback) {
      report = MockDB.findById('reports', id);
    } else {
      report = await Report.findById(id);
    }

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Verify ownership (patients can only see their own reports)
    if (req.user.role === 'patient' && report.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this report' });
    }

    res.status(200).json({
      success: true,
      report
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Download PDF Report
// @route   GET /api/reports/:id/pdf
// @access  Private
const downloadReportPDF = async (req, res) => {
  const { id } = req.params;

  try {
    let report;
    if (global.dbFallback) {
      report = MockDB.findById('reports', id);
    } else {
      report = await Report.findById(id);
    }

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Verify ownership
    if (req.user.role === 'patient' && report.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Set Response Headers for PDF streaming
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=mediscan_report_${id}.pdf`);

    generatePDFReport(report, res);
  } catch (err) {
    console.error('PDF Generation Error:', err);
    res.status(500).json({ success: false, message: 'PDF Generation failed' });
  }
};

module.exports = {
  getMyReports,
  getPatientHistory,
  updatePatientHistory,
  getReportById,
  downloadReportPDF
};
