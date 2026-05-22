const express = require('express');
const router = express.Router();
const {
  getMyReports,
  getPatientHistory,
  updatePatientHistory,
  getReportById,
  downloadReportPDF
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, getMyReports);
router.get('/history/:patientId', protect, getPatientHistory);
router.put('/history/:patientId', protect, authorize('doctor'), updatePatientHistory);
router.get('/:id', protect, getReportById);
router.get('/:id/pdf', protect, downloadReportPDF);

module.exports = router;
