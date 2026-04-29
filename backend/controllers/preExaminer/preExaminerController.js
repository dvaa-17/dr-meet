/**
 * Pre-Examiner Controller
 * Handles business logic for pre-examination operations.
 */

const PreExaminerModel = require('../../models/preExaminer/preExaminerModel');
const { sendSuccess, sendError } = require('../../global/utils/responseHandler');
const { STATUS_CODES } = require('../../global/utils/constants');

const createExamination = async (req, res, next) => {
  try {
    const { patient_id, blood_pressure, heart_rate, temperature, weight, height, symptoms, notes } = req.body;

    const result = await PreExaminerModel.create({
      patient_id,
      examiner_id: req.user.id,
      blood_pressure,
      heart_rate,
      temperature,
      weight,
      height,
      symptoms,
      notes,
    });

    const examination = await PreExaminerModel.findById(result.insertId);
    return sendSuccess(res, STATUS_CODES.CREATED, 'Pre-examination recorded successfully.', { examination });
  } catch (error) {
    next(error);
  }
};

const getMyExaminations = async (req, res, next) => {
  try {
    const { date } = req.query;
    
    // Pulse high-fidelity date synchronization: use IST today as baseline
    const now = new Date();
    const istDate = new Date(now.getTime() + (330 * 60 * 1000));
    const y = istDate.getUTCFullYear();
    const m = String(istDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(istDate.getUTCDate()).padStart(2, '0');
    const todayDate = `${y}-${m}-${d}`;
    const finalDate = date || todayDate;

    const ReceptionModel = require('../../models/reception/receptionModel');
    const { appointments } = await ReceptionModel.findAll({ 
      date: finalDate,
      hasVitals: true 
    });
    return sendSuccess(res, STATUS_CODES.OK, 'Examinations fetched successfully.', { examinations: appointments });
  } catch (error) {
    next(error);
  }
};

const getExaminationById = async (req, res, next) => {
  try {
    const examination = await PreExaminerModel.findById(req.params.id);
    if (!examination) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'Examination record not found.');
    }
    return sendSuccess(res, STATUS_CODES.OK, 'Examination fetched successfully.', { examination });
  } catch (error) {
    next(error);
  }
};
const getQueue = async (req, res, next) => {
  try {
    const { date, hasVitals } = req.query;
    
    // Pulse high-fidelity date synchronization: use IST today as baseline
    const now = new Date();
    const istDate = new Date(now.getTime() + (330 * 60 * 1000));
    const y = istDate.getUTCFullYear();
    const m = String(istDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(istDate.getUTCDate()).padStart(2, '0');
    const todayDate = `${y}-${m}-${d}`;
    const finalDate = date || todayDate;

    const ReceptionModel = require('../../models/reception/receptionModel');
    const fetchingQueue = hasVitals === 'false' || hasVitals === undefined;

    const { appointments } = await ReceptionModel.findAll({ 
      date: finalDate,
      hasVitals: !fetchingQueue, // true for history, false for queue
      onlyCheckedIn: true
    });

    return sendSuccess(res, STATUS_CODES.OK, 'Queue diagnostic registry fetched successfully.', { appointments });
  } catch (error) {
    next(error);
  }
};
const saveMedicalStatus = async (req, res, next) => {
  try {
    const PatientModel = require('../../models/patient/patientModel');
    const { ROLES } = require('../../global/utils/constants');
    
    let updateData = { ...req.body };
    
    // Strict Clinical Data Protection: If user is a doctor, they can only update diagnosis and prescriptions.
    // They are restricted from editing intake data provided by pre-examiners.
    if (req.user.role === ROLES.DOCTOR) {
      // Functional archival pulse: Doctors are restricted from overriding core vitals capture during intake,
      // but must be permitted to archive clinical examination findings (symptoms, hair assessment, etc.)
      const restrictedFields = [
        'temperature', 'heart_rate', 'pulse', 'bp', 
        'oxygen_saturation', 'body_weight', 'height', 'blood_group'
      ];
      restrictedFields.forEach(field => delete updateData[field]);
    }

    const result = await PatientModel.saveMedicalStatus(updateData);
    return sendSuccess(res, STATUS_CODES.OK, 'Medical status identifying interaction pulses archived successfully.', { id: result.insertId });
  } catch (error) {
    next(error);
  }
};
const getMedicalStatus = async (req, res, next) => {
  try {
    const PatientModel = require('../../models/patient/patientModel');
    const status = await PatientModel.findMedicalStatusByUserId(req.params.patientId);
    return sendSuccess(res, STATUS_CODES.OK, 'Medical status fetched successfully.', { status });
  } catch (error) {
    next(error);
  }
};
const getPatientAppointments = async (req, res, next) => {
  try {
    const ReceptionModel = require('../../models/reception/receptionModel');
    const appointments = await ReceptionModel.findByPatientId(req.params.patientId);
    return sendSuccess(res, STATUS_CODES.OK, 'Patient appointments fetched successfully.', { appointments });
  } catch (error) {
    next(error);
  }
};
const updateEmergencyStatus = async (req, res, next) => {
  try {
    const { appointmentId, isEmergency } = req.body;
    const ReceptionModel = require('../../models/reception/receptionModel');
    await ReceptionModel.updateEmergencyStatus(parseInt(appointmentId), isEmergency);
    return sendSuccess(res, STATUS_CODES.OK, 'Emergency status updated successfully in archival registry.', { appointmentId: parseInt(appointmentId), isEmergency });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const ReceptionModel = require('../../models/reception/receptionModel');
    
    // Pulse high-fidelity date synchronization: use IST for dashboard "today" baseline
    const now = new Date();
    // Offset by +5:30 to get IST date string (IST = UTC + 330 minutes)
    const istNow = new Date(now.getTime() + (330 * 60 * 1000));
    const todayDate = istNow.toISOString().split('T')[0];
    
    const { appointments: queue } = await ReceptionModel.findAll({ date: todayDate, hasVitals: false, onlyCheckedIn: true });
    const { appointments: history } = await ReceptionModel.findAll({ date: todayDate, hasVitals: true, onlyCheckedIn: true });

    return sendSuccess(res, STATUS_CODES.OK, 'Clinical dashboard registry fetched successfully.', { 
      queue, 
      history,
      summary: {
        pending: queue.length,
        completed: history.length
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExamination,
  getMyExaminations,
  getExaminationById,
  getQueue,
  getDashboard,
  saveMedicalStatus,
  getMedicalStatus,
  getPatientAppointments,
  updateEmergencyStatus
};
