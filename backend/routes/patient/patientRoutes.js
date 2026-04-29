/**
 * Patient Routes
 * All routes are prefixed with /api/patient
 */

const express = require('express');
const router = express.Router();
const { 
  getProfile, 
  updateProfile, 
  getAllPatients, 
  getMedicalStatus,
  getMyAppointments,
  getMyRecords
} = require('../../controllers/patient/patientController');
const { authenticate, authorize } = require('../../global/middlewares/authMiddleware');
const { ROLES } = require('../../global/utils/constants');

// GET /api/patient/all — Get all patients (doctor, pre-examiner, reception)
router.get('/all', authenticate, authorize(ROLES.DOCTOR, ROLES.PRE_EXAMINER, ROLES.RECEPTION), getAllPatients);

// GET /api/patient/profile — Get current patient's profile (patient only)
router.get('/profile', authenticate, authorize(ROLES.PATIENT), getProfile);

// PUT /api/patient/profile — Update current patient's profile (patient only)
router.put('/profile', authenticate, authorize(ROLES.PATIENT), updateProfile);

// GET /api/patient/medical-status — Get current patient's medical status (patient only)
router.get('/medical-status', authenticate, authorize(ROLES.PATIENT), getMedicalStatus);

// GET /api/patient/appointments — Get current patient's appointments (patient only)
router.get('/appointments', authenticate, authorize(ROLES.PATIENT), getMyAppointments);

// GET /api/patient/records — Get current patient's clinical records (patient only)
router.get('/records', authenticate, authorize(ROLES.PATIENT), getMyRecords);

module.exports = router;
