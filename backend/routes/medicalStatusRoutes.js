const express = require('express');
const router = express.Router();
const { saveMedicalStatus } = require('../controllers/preExaminer/preExaminerController');
const { authenticate, authorize } = require('../global/middlewares/authMiddleware');
const { ROLES } = require('../global/utils/constants');

// PUT /api/medical-status/update — Update patient vitals only (Strictly isolated from appointments)
router.put('/update', authenticate, authorize(ROLES.PRE_EXAMINER), saveMedicalStatus);

module.exports = router;
