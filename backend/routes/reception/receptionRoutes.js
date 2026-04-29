/**
 * Reception Routes
 * All routes are prefixed with /api/reception
 */

const express = require('express');
const router = express.Router();
const { 
  createAppointment, 
  getAllAppointments, 
  getAppointmentById, 
  updateAppointmentStatus,
  registerPatient,
  searchPatients,
  getDoctors,
  getPatientDetails,
  getStaff,
  getIndiaStates,
  getDashboardStats
} = require('../../controllers/reception/receptionController');
const { authenticate, authorize } = require('../../global/middlewares/authMiddleware');
const { validateBody } = require('../../global/middlewares/validationMiddleware');
const { ROLES } = require('../../global/utils/constants');

// GET /api/reception/dashboard/stats — Get summary stats (staff counts, etc)
router.get('/dashboard/stats', authenticate, authorize(ROLES.RECEPTION), getDashboardStats);

// GET /api/reception/doctors — Get all doctors
router.get('/doctors', authenticate, authorize(ROLES.RECEPTION), getDoctors);

// GET /api/reception/patients/search — Search patients by name/phone
router.get('/patients/search', authenticate, authorize(ROLES.RECEPTION), searchPatients);

// GET /api/reception/patient/:id — Get patient demographics and history
router.get('/patient/:id', authenticate, authorize(ROLES.RECEPTION, ROLES.DOCTOR), getPatientDetails);

// POST /api/reception/patient/register — Register a new patient
router.post(
  '/patient/register',
  authenticate,
  authorize(ROLES.RECEPTION),
  validateBody(['name', 'phone', 'sex', 'age']),
  registerPatient
);

// POST /api/reception/appointment — Create a new appointment (reception only)
router.post(
  '/appointment',
  authenticate,
  authorize(ROLES.RECEPTION),
  validateBody(['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']),
  createAppointment
);

// GET /api/reception/appointments — Get all appointments (reception, pre-examiner)
router.get('/appointments', authenticate, authorize(ROLES.RECEPTION, ROLES.PRE_EXAMINER), getAllAppointments);

// GET /api/reception/appointment/:id — Get appointment by ID
router.get('/appointment/:id', authenticate, authorize(ROLES.RECEPTION, ROLES.DOCTOR), getAppointmentById);

// PATCH /api/reception/appointment/:id/status — Update appointment status
router.patch(
  '/appointment/:id/status',
  authenticate,
  authorize(ROLES.RECEPTION, ROLES.DOCTOR, ROLES.PRE_EXAMINER),
  validateBody(['status']),
  updateAppointmentStatus
);

// GET /api/reception/staff — Get all clinical staff (Doctors & Pre-Examiners)
router.get('/staff', authenticate, authorize(ROLES.RECEPTION), getStaff);

// GET /api/reception/india/states — Get all India states and cities
router.get('/india/states', authenticate, authorize(ROLES.RECEPTION), getIndiaStates);

module.exports = router;
