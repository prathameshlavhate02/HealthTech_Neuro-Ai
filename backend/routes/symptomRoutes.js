const express = require('express');
const router = express.Router();
const { checkSymptoms, getSymptomsList } = require('../controllers/symptomController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateSymptomCheck } = require('../middleware/validateMiddleware');

router.get('/', getSymptomsList);
router.post('/check', protect, authorize('patient'), validateSymptomCheck, checkSymptoms);
router.post('/', protect, authorize('patient'), validateSymptomCheck, checkSymptoms);

module.exports = router;
