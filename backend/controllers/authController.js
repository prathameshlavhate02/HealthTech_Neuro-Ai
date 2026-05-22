const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const MockDB = require('../config/mockDb');
const { generateToken } = require('../utils/tokenGenerator');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, age, gender, phone } = req.body;

  try {
    if (global.dbFallback) {
      const existingUser = MockDB.findOne('users', { email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = MockDB.create('users', {
        name,
        email,
        password: hashedPassword,
        role: 'patient',
        age: age ? parseInt(age) : undefined,
        gender,
        phone
      });

      // Create empty medical history
      MockDB.create('medicalHistory', {
        patient: newUser._id,
        allergies: [],
        conditions: [],
        medications: [],
        notes: ''
      });

      const token = generateToken(newUser._id);
      return res.status(201).json({
        success: true,
        token,
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          age: newUser.age,
          gender: newUser.gender
        }
      });
    } else {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: 'patient',
        age,
        gender,
        phone
      });

      const token = generateToken(user._id);
      return res.status(201).json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          age: user.age,
          gender: user.gender
        }
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Login user/doctor
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (global.dbFallback) {
      const user = MockDB.findOne('users', { email });
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      let doctorDetails = null;
      if (user.role === 'doctor') {
        doctorDetails = MockDB.findOne('doctors', { email: user.email }) || MockDB.findOne('doctors', { user: user._id });
      }

      const token = generateToken(user._id);
      return res.json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          age: user.age,
          gender: user.gender,
          doctorDetails
        }
      });
    } else {
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      let doctorDetails = null;
      if (user.role === 'doctor') {
        doctorDetails = await Doctor.findOne({ user: user._id });
      }

      const token = generateToken(user._id);
      return res.json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          age: user.age,
          gender: user.gender,
          doctorDetails
        }
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Register Doctor
// @route   POST /api/auth/doctor/register
// @access  Public
const registerDoctor = async (req, res) => {
  const {
    name,
    email,
    password,
    specialization,
    experience,
    hospital,
    fees,
    availability,
    phone
  } = req.body;

  try {
    if (global.dbFallback) {
      const existingUser = MockDB.findOne('users', { email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = MockDB.create('users', {
        name,
        email,
        password: hashedPassword,
        role: 'doctor',
        phone
      });

      const doctor = MockDB.create('doctors', {
        user: user._id,
        name,
        email,
        specialization,
        experience: parseInt(experience),
        hospital,
        fees: parseInt(fees),
        availability: Array.isArray(availability) ? availability : [availability],
        ratings: 4.5
      });

      const token = generateToken(user._id);
      return res.status(201).json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          doctorDetails: doctor
        }
      });
    } else {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: 'doctor',
        phone
      });

      const doctor = await Doctor.create({
        user: user._id,
        specialization,
        experience,
        hospital,
        fees,
        availability: Array.isArray(availability) ? availability : [availability],
        ratings: 4.5
      });

      const token = generateToken(user._id);
      return res.status(201).json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          doctorDetails: doctor
        }
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    let doctorDetails = null;
    if (req.user.role === 'doctor') {
      if (global.dbFallback) {
        doctorDetails = MockDB.findOne('doctors', { email: req.user.email }) || MockDB.findOne('doctors', { user: req.user._id });
      } else {
        doctorDetails = await Doctor.findOne({ user: req.user._id });
      }
    }

    res.json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        age: req.user.age,
        gender: req.user.gender,
        phone: req.user.phone,
        doctorDetails
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  registerDoctor,
  getMe
};
