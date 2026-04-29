/**
 * Doctor Routes
 * All routes are prefixed with /api/doctor
 */

const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllDoctors, getAppointments, getAnalytics } = require('../../controllers/doctor/doctorController');
const { authenticate, authorize } = require('../../global/middlewares/authMiddleware');
const { ROLES } = require('../../global/utils/constants');

// GET /api/doctor/all - Get all doctors (accessible by all authenticated users)
router.get('/all', authenticate, getAllDoctors);

// GET /api/doctor/profile - Get current doctor's profile (doctor only)
router.get('/profile', authenticate, authorize(ROLES.DOCTOR), getProfile);

// GET /api/doctor/appointments - Get current doctor's appointments (doctor only)
router.get('/appointments', authenticate, authorize(ROLES.DOCTOR), getAppointments);

// GET /api/doctor/analytics - Get real-time practice analytics (doctor only)
router.get('/analytics', authenticate, authorize(ROLES.DOCTOR), getAnalytics);

// GET /api/doctor/finances - Get real-time financial data (doctor only)
const { getFinances, getAllTransactions, getPredictions, getPatientFinanceDetail } = require('../../controllers/doctor/doctorController');
router.get('/finances', authenticate, authorize(ROLES.DOCTOR), getFinances);
router.get('/transactions', authenticate, authorize(ROLES.DOCTOR), getAllTransactions);
router.get('/patient-finance/:patientId', authenticate, authorize(ROLES.DOCTOR), getPatientFinanceDetail);
router.get('/predictions', authenticate, authorize(ROLES.DOCTOR, ROLES.RECEPTION), getPredictions);

// PUT /api/doctor/profile - Update current doctor's profile (doctor only)
router.put('/profile', authenticate, authorize(ROLES.DOCTOR), updateProfile);

module.exports = router;
