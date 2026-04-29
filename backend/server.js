/**
 * Dr. Meet - Backend Server
 * =========================
 * Production-ready Node.js backend using Express.js
 * with strict MVC architecture and role-based authentication.
 *
 * Portals: Doctor, Patient, Pre-Examiner, Reception
 * Database: MySQL (mysql2)
 * Auth: JWT-based with role-based access control
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Database
const { testConnection } = require('./config/db');

// Models (for table initialization)
const UserModel = require('./models/userModel');
const DoctorModel = require('./models/doctor/doctorModel');
const PatientModel = require('./models/patient/patientModel');
const PreExaminerModel = require('./models/preExaminer/preExaminerModel');
const ReceptionModel = require('./models/reception/receptionModel');

// Routes
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctor/doctorRoutes');
const patientRoutes = require('./routes/patient/patientRoutes');
const preExaminerRoutes = require('./routes/preExaminer/preExaminerRoutes');
const receptionRoutes = require('./routes/reception/receptionRoutes');
const medicalStatusRoutes = require('./routes/medicalStatusRoutes');

// Middlewares
const { notFoundHandler, errorHandler } = require('./global/middlewares/errorMiddleware');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// ─── Global Middlewares ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ─── API Routes ──────────────────────────────────────────────────────
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Dr. Meet API is running',
    timestamp: new Date().toISOString(),
  });
});

// Global auth routes
app.use('/api/auth', authRoutes);

// Portal-specific routes
app.use('/api/doctor', doctorRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/pre-examiner', preExaminerRoutes);
app.use('/api/reception', receptionRoutes);
app.use('/api/medical-status', medicalStatusRoutes);

// ─── Error Handling ──────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── Database Initialization & Server Start ──────────────────────────
const initializeDatabase = async () => {
  try {
    // Test database connection
    await testConnection();

    // Create tables if they don't exist (order matters for foreign keys)
    await UserModel.createTable();
    console.log('✅ Users table ready');

    await DoctorModel.createTable();
    console.log('✅ Doctor profiles table ready');

    await PatientModel.createTable();
    console.log('✅ Patient profiles table ready');

    await PreExaminerModel.createTable();
    console.log('✅ Pre-examinations table ready');

    await ReceptionModel.createTable();
    console.log('✅ Appointments table ready');

    // Create uploads directory if not exists
    const uploadDir = path.join(__dirname, 'public/uploads/profile_pics');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log('✅ Profile pictures directory created');
    }

    console.log('✅ All database tables initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(`\n🚀 Dr. Meet Server running on http://localhost:${PORT}`);
    console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔑 Auth API:     http://localhost:${PORT}/api/auth`);
    console.log(`👨‍⚕️ Doctor API:   http://localhost:${PORT}/api/doctor`);
    console.log(`🧑‍🤝‍🧑 Patient API:  http://localhost:${PORT}/api/patient`);
    console.log(`🩺 Pre-Exam API: http://localhost:${PORT}/api/pre-examiner`);
    console.log(`🏥 Reception API: http://localhost:${PORT}/api/reception`);
    console.log(`🔬 Medical API:   http://localhost:${PORT}/api/medical-status\n`);
  });
};

startServer();
