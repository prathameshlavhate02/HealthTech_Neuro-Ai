const Doctor = require('../models/Doctor');
const MockDB = require('../config/mockDb');

// @desc    Get all doctors (with filtering)
// @route   GET /api/doctors
// @access  Private
const getDoctors = async (req, res) => {
  const { specialization } = req.query;

  try {
    let doctors = [];
    if (global.dbFallback) {
      doctors = MockDB.find('doctors');
      if (specialization) {
        doctors = doctors.filter(doc => 
          doc.specialization.toLowerCase().includes(specialization.toLowerCase())
        );
      }
    } else {
      let query = {};
      if (specialization) {
        query.specialization = { $regex: specialization, $options: 'i' };
      }
      doctors = await Doctor.find(query).populate('user', 'name email phone');
    }

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Private
const getDoctorById = async (req, res) => {
  const { id } = req.params;

  try {
    let doctor;
    if (global.dbFallback) {
      doctor = MockDB.findById('doctors', id);
    } else {
      doctor = await Doctor.findById(id).populate('user', 'name email phone');
    }

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({
      success: true,
      doctor
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorById
};
