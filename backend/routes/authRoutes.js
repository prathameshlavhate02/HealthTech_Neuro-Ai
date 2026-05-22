const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  registerDoctor,
  getMe
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegistration, validateLogin } = require('../middleware/validateMiddleware');

router.post('/register', validateRegistration, registerUser);
router.post('/login', validateLogin, loginUser);
router.post('/doctor/register', registerDoctor);
router.get('/me', protect, getMe);

module.exports = router;
