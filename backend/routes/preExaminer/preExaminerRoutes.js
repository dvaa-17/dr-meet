/**
 * Pre-Examiner Routes
 * All routes are prefixed with /api/pre-examiner
 */

const express = require('express');
const router = express.Router();
const { createExamination, getMyExaminations, getExaminationById, getQueue, getDashboard, saveMedicalStatus, getMedicalStatus, getPatientAppointments, updateEmergencyStatus } = require('../../controllers/preExaminer/preExaminerController');
const { authenticate, authorize } = require('../../global/middlewares/authMiddleware');
const { validateBody } = require('../../global/middlewares/validationMiddleware');
const { ROLES } = require('../../global/utils/constants');

// POST /api/pre-examiner/examination — Create a new examination (pre-examiner only)
router.post(
  '/examination',
  authenticate,
  authorize(ROLES.PRE_EXAMINER),
  validateBody(['patient_id']),
  createExamination
);

// GET /api/pre-examiner/examinations — Get all examinations by current pre-examiner
router.get('/examinations', authenticate, authorize(ROLES.PRE_EXAMINER), getMyExaminations);

// POST /api/pre-examiner/medical-status — Save medical status checklist (pre-examiner only)
router.post('/medical-status', authenticate, authorize(ROLES.PRE_EXAMINER, ROLES.DOCTOR, ROLES.RECEPTIONIST), saveMedicalStatus);
router.get('/medical-status/:patientId', authenticate, authorize(ROLES.PRE_EXAMINER), getMedicalStatus);
router.get('/appointments/:patientId', authenticate, authorize(ROLES.PRE_EXAMINER), getPatientAppointments);

// POST /api/pre-examiner/emergency — Update appointment emergency status
router.post('/emergency', authenticate, authorize(ROLES.PRE_EXAMINER), updateEmergencyStatus);

// GET /api/pre-examiner/dashboard — Get consolidated dashboard for current date
router.get('/dashboard', authenticate, authorize(ROLES.PRE_EXAMINER), getDashboard);

// GET /api/pre-examiner/queue — Get today's appointment queue for pre-examination
router.get('/queue', authenticate, authorize(ROLES.PRE_EXAMINER), getQueue);

// GET /api/pre-examiner/examination/:id — Get examination by ID
router.get('/examination/:id', authenticate, authorize(ROLES.PRE_EXAMINER, ROLES.DOCTOR), getExaminationById);

module.exports = router;
