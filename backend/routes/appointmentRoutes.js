const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateAppointment } = require('../middleware/validateMiddleware');

router.route('/')
  .post(protect, authorize('patient'), validateAppointment, bookAppointment)
  .get(protect, getMyAppointments);

router.route('/:id')
  .put(protect, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
