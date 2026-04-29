/**
 * Patient Controller
 * Handles business logic for patient-specific operations.
 */

const PatientModel = require('../../models/patient/patientModel');
const { sendSuccess, sendError } = require('../../global/utils/responseHandler');
const { STATUS_CODES } = require('../../global/utils/constants');

const getProfile = async (req, res, next) => {
  try {
    const profile = await PatientModel.findByUserId(req.user.id);
    if (!profile) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'Patient profile not found.');
    }
    return sendSuccess(res, STATUS_CODES.OK, 'Patient profile fetched successfully.', { profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { date_of_birth, gender, blood_group, address, emergency_contact, medical_history } = req.body;

    const existing = await PatientModel.findByUserId(req.user.id);
    if (!existing) {
      await PatientModel.create({
        user_id: req.user.id,
        date_of_birth,
        gender,
        blood_group,
        address,
        emergency_contact,
        medical_history,
      });
    } else {
      await PatientModel.updateByUserId(req.user.id, {
        date_of_birth,
        gender,
        blood_group,
        address,
        emergency_contact,
        medical_history,
      });
    }

    const updatedProfile = await PatientModel.findByUserId(req.user.id);
    return sendSuccess(res, STATUS_CODES.OK, 'Patient profile updated successfully.', { profile: updatedProfile });
  } catch (error) {
    next(error);
  }
};

const ReceptionModel = require('../../models/reception/receptionModel');

const getMedicalStatus = async (req, res, next) => {
  try {
    // Pulse authorized archival registry: Strictly pull latest status from the medical_status table
    const status = await PatientModel.findMedicalStatusByUserId(req.user.id);
    
    // Fetch next upcoming appointment for clinical context
    const appointments = await ReceptionModel.findByPatientId(req.user.id);
    const nextAppointment = appointments.find(appt => {
      const apptDate = new Date(appt.appointment_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return apptDate >= today;
    });

    // Return success regardless of whether status exists to allow frontend to handle gracefully
    return sendSuccess(res, STATUS_CODES.OK, 'Medical status and next appointment fetched successfully.', { 
      status: status || null, 
      next_appointment: nextAppointment || null 
    });
  } catch (error) {
    next(error);
  }
};
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await ReceptionModel.findByPatientId(req.user.id);
    return sendSuccess(res, STATUS_CODES.OK, 'Appointments fetched successfully.', { appointments });
  } catch (error) {
    next(error);
  }
};

const getMyRecords = async (req, res, next) => {
  try {
    const records = await PatientModel.findMedicalStatusHistoryByUserId(req.user.id);
    return sendSuccess(res, STATUS_CODES.OK, 'Records fetched successfully.', { records });
  } catch (error) {
    next(error);
  }
};

const getAllPatients = async (req, res, next) => {
  try {
    const patients = await PatientModel.findAll();
    return sendSuccess(res, STATUS_CODES.OK, 'Patients fetched successfully.', { patients });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  getProfile, 
  updateProfile, 
  getAllPatients, 
  getMedicalStatus,
  getMyAppointments,
  getMyRecords
};
