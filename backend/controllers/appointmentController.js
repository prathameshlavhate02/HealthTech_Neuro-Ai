const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const MockDB = require('../config/mockDb');

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (Patient)
const bookAppointment = async (req, res) => {
  const { doctorId, date, slot, notes, type } = req.body;
  const patientId = req.user._id;
  const patientName = req.user.name;

  try {
    let doctorDetails;
    let doctorUserId;
    if (global.dbFallback) {
      doctorDetails = MockDB.findById('doctors', doctorId);
      if (!doctorDetails) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorUserId = doctorDetails.user;
    } else {
      doctorDetails = await Doctor.findById(doctorId).populate('user', 'name');
      if (!doctorDetails) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorUserId = doctorDetails.user._id;
    }

    const doctorName = doctorDetails.name || (doctorDetails.user && doctorDetails.user.name) || 'Doctor';
    const specialization = doctorDetails.specialization;

    // Check for duplicate booking (same doctor, same date, same slot)
    let duplicate;
    if (global.dbFallback) {
      duplicate = MockDB.findOne('appointments', {
        doctor: doctorId,
        date,
        slot,
        status: 'accepted'
      });
    } else {
      duplicate = await Appointment.findOne({
        doctor: doctorId,
        date,
        slot,
        status: 'accepted'
      });
    }

    if (duplicate) {
      return res.status(400).json({ success: false, message: 'This slot is already booked and accepted' });
    }

    const appointmentData = {
      patient: patientId,
      doctor: doctorId,
      patientName,
      doctorName,
      specialization,
      date,
      slot,
      notes,
      type: type || 'video',
      status: 'pending'
    };

    let appointment;
    if (global.dbFallback) {
      appointment = MockDB.create('appointments', appointmentData);
    } else {
      appointment = await Appointment.create(appointmentData);
    }

    res.status(201).json({
      success: true,
      message: 'Appointment requested successfully',
      appointment
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get current user's appointments
// @route   GET /api/appointments
// @access  Private
const getMyAppointments = async (req, res) => {
  const userId = req.user._id;
  const role = req.user.role;

  try {
    let appointments = [];
    if (global.dbFallback) {
      if (role === 'doctor') {
        // Find doctor details linked to user
        const doctor = MockDB.findOne('doctors', { user: userId });
        if (doctor) {
          appointments = MockDB.find('appointments', { doctor: doctor._id });
        }
      } else {
        appointments = MockDB.find('appointments', { patient: userId });
      }
    } else {
      if (role === 'doctor') {
        const doctor = await Doctor.findOne({ user: userId });
        if (doctor) {
          appointments = await Appointment.find({ doctor: doctor._id }).populate('patient', 'name email phone');
        }
      } else {
        appointments = await Appointment.find({ patient: userId }).populate('doctor', 'specialization hospital');
      }
    }

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private (Doctor)
const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // accepted, rejected, completed

  if (!['accepted', 'rejected', 'completed'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status update' });
  }

  try {
    let appointment;
    if (global.dbFallback) {
      appointment = MockDB.findById('appointments', id);
      if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      // Check if this doctor owns it
      const doctor = MockDB.findOne('doctors', { user: req.user._id });
      if (!doctor || appointment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to manage this appointment' });
      }

      appointment = MockDB.findByIdAndUpdate('appointments', id, { status });
    } else {
      appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || appointment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to manage this appointment' });
      }

      appointment.status = status;
      await appointment.save();
    }

    res.status(200).json({
      success: true,
      message: `Appointment ${status}`,
      appointment
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus
};
