const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();


// 🔐 Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);


// 🌐 CORS CONFIG (IMPORTANT FIX)
app.use(
  cors({
    origin: 'http://localhost:5173', // frontend URL
    credentials: true,
  })
);


// 📦 Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// 🚫 Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});
app.use('/api', limiter);


// 🏠 Root Route
app.get('/', (req, res) => {
  res.json({
    name: 'MediScan AI API',
    version: '1.0.0',
    status: 'online',
    mode: global.dbFallback ? 'JSON-Mock' : 'MongoDB',
  });
});


// 📂 Import Routes
const authRoutes = require('./routes/authRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const reportRoutes = require('./routes/reportRoutes');


// 🔗 Mount Routes (UPDATED)
app.use('/api/auth', authRoutes);
app.use('/api/symptom', symptomRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/diagnose', symptomRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reports', reportRoutes);


// ❌ Error Handler (must be last middleware)
app.use(errorHandler);


// 🚀 Server Start
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // DB connection (MongoDB OR Mock fallback)
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      console.log(`🔗 API Base: http://localhost:${PORT}`);
      console.log(`🧠 DB Mode: ${global.dbFallback ? 'Mock JSON' : 'MongoDB'}`);
    });
  } catch (error) {
    console.error('❌ Server failed to start:', error.message);
    process.exit(1);
  }
};

startServer();