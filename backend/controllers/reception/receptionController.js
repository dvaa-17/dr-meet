/**
 * Reception Controller
 * Handles business logic for reception/appointment operations.
 */

const ReceptionModel = require('../../models/reception/receptionModel');
const { pool } = require('../../config/db');
const { sendSuccess, sendError } = require('../../global/utils/responseHandler');
const { STATUS_CODES } = require('../../global/utils/constants');
const UserModel = require('../../models/userModel');
const PatientModel = require('../../models/patient/patientModel');
const bcrypt = require('bcryptjs');

const createAppointment = async (req, res, next) => {
  try {
    const { 
      patient_id, 
      doctor_id, 
      specialist,
      appointment_date, 
      appointment_time, 
      timing,
      payment_status,
      payment_amount,
      reason, 
      notes 
    } = req.body;

    const transactionId = req.body.transaction_id || 'TXN1234';

    const result = await ReceptionModel.create({
      patient_id,
      doctor_id,
      specialization: specialist,
      appointment_date,
      appointment_timings: timing || appointment_time,
      payment_amount,
      payment_mode: req.body.payment_mode || 'Cash',
      transaction_id: transactionId,
      reason,
      notes
    });

    const appointment = await ReceptionModel.findById(result.insertId);

    // Save blood group to medical_status table if provided to ensure it appears in clinical workstation
    if (req.body.bloodGroup) {
      try {
        await PatientModel.saveMedicalStatus({
          patient_id: patient_id,
          appointment_id: result.insertId,
          blood_group: req.body.bloodGroup
        });
      } catch (bgErr) {
        console.error('Blood group critical archival warning:', bgErr.message);
      }
    }

    return sendSuccess(res, STATUS_CODES.CREATED, 'Appointment created successfully.', { appointment });
  } catch (error) {
    next(error);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const { today, date, from, to, page, limit, onlyCheckedIn } = req.query;
    const { appointments, pagination } = await ReceptionModel.findAll({ 
      today: today === 'true', 
      date: date || null,
      from: from || null,
      to: to || null,
      page: page ? parseInt(page) : 1, 
      limit: limit ? parseInt(limit) : 50,
      onlyCheckedIn: onlyCheckedIn === 'true'
    });
    return sendSuccess(res, STATUS_CODES.OK, 'Appointments fetched successfully.', { appointments, pagination });
  } catch (error) {
    next(error);
  }
};

const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await ReceptionModel.findById(req.params.id);
    if (!appointment) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'Appointment not found.');
    }
    return sendSuccess(res, STATUS_CODES.OK, 'Appointment fetched successfully.', { appointment });
  } catch (error) {
    next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['scheduled', 'checked_in', 'in_progress', 'pre-exam-completed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return sendError(res, STATUS_CODES.BAD_REQUEST, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const appointment = await ReceptionModel.findById(req.params.id);
    if (!appointment) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'Appointment not found.');
    }

    await ReceptionModel.updateStatus(req.params.id, status);
    const updated = await ReceptionModel.findById(req.params.id);
    return sendSuccess(res, STATUS_CODES.OK, 'Appointment status updated successfully.', { appointment: updated });
  } catch (error) {
    next(error);
  }
};

const registerPatient = async (req, res, next) => {
  try {
    const { 
      name, phone, email, sex, age, 
      dob, state, city, address, 
      emergencyContactName, emergencyContactPhone,
      bloodGroup 
    } = req.body;

    // Check if phone or email already exists in users table
    const existingUserByPhone = await UserModel.findByPhone(phone);
    if (existingUserByPhone) {
      return sendError(res, STATUS_CODES.CONFLICT, 'phone number already exists');
    }

    if (email) {
      const existingUserByEmail = await UserModel.findByEmail(email);
      if (existingUserByEmail) {
        return sendError(res, STATUS_CODES.CONFLICT, 'email already exists');
      }
    }

    // Functional archival pulse: Removed uniqueness validation for emergency contacts 
    // to permit clinical family-linked archival synchronization.


    // Default password as phone for initial login (standard practice defined earlier)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(phone, salt);

    const result = await UserModel.create({
      name,
      phone,
      email,
      password: hashedPassword,
      security_pin: '0000',
      role: 'patient',
      sex,
      age,
      dob,
      state,
      city,
      address,
      emergency_contact_person: emergencyContactName,
      emergency_contact_number: emergencyContactPhone
    });

    const user = await UserModel.findById(result.insertId);

    // Save blood group to medical_status table if provided
    if (bloodGroup) {
      try {
        const PatientModel = require('../../models/patient/patientModel');
        await PatientModel.saveMedicalStatus({
          patient_id: result.insertId,
          blood_group: bloodGroup
        });
      } catch (bgErr) {
        console.error('Blood group save warning:', bgErr.message);
      }
    }

    return sendSuccess(res, STATUS_CODES.CREATED, 'Patient registered successfully.', { user });
  } catch (error) {
    next(error);
  }
};

const searchPatients = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
       return sendSuccess(res, STATUS_CODES.OK, 'Search query empty.', { patients: [] });
    }
    const patients = await UserModel.search(q, 'patient');
    return sendSuccess(res, STATUS_CODES.OK, 'Patients searched successfully.', { patients });
  } catch (error) {
    next(error);
  }
};

const getPatientDetails = async (req, res, next) => {
  try {
    const rawId = req.params.id;
    // Sanitise ID (Extract number from 'UH-N')
    const patientId = rawId.includes('-') ? rawId.split('-')[1] : rawId;
    
    const user = await UserModel.findById(patientId);
    
    if (!user) {
      return sendError(res, STATUS_CODES.NOT_FOUND, 'Patient not found');
    }

    const history = await ReceptionModel.findByPatientId(patientId);
    const medicalStatusLatest = await PatientModel.findMedicalStatusByUserId(patientId);
    const medicalStatusHistory = await PatientModel.findMedicalStatusHistoryByUserId(patientId);
    
    // Format for easier UI consumption
    const patient = {
      id: `PID-${user.id}`,
      name: user.name,
      phone: user.phone,
      sex: user.sex,
      age: user.age,
      email: user.email,
      dob: user.dob,
      city: user.city,
      state: user.state,
      address: user.address,
      emergency_contact_person: user.emergency_contact_person,
      emergency_contact_number: user.emergency_contact_number,
      medical_status: medicalStatusLatest,
      medical_records: medicalStatusHistory,
      history: history.map(h => ({
        id: h.id,
        date: h.appointment_date,
        time: h.appointment_timings,
        doctor: h.doctor_name,
        specialization: h.specialization,
        reason: h.reason,
        payment_amount: h.payment_amount,
        payment_mode: h.payment_mode,
        status: h.status,
        // Include joined vitals for high-fidelity clinical history view
        temperature: h.temperature,
        heart_rate: h.heart_rate,
        bp: h.registered_bp,
        oxygen_saturation: h.oxygen_saturation,
        body_weight: h.body_weight,
        height: h.height,
        clinical_checklist: h.clinical_checklist,
        clinical_diagnosis_notes: h.clinical_diagnosis_notes,
        scalp_analysis: h.scalp_analysis,
        pattern_stage: h.pattern_stage,
        hair_color: h.hair_color,
        hair_condition: h.hair_condition,
        hair_type: h.hair_type,
        prescribed_medicine: h.prescribed_medicine,
        dosage: h.dosage,
        dosage_duration: h.dosage_duration,
        timing_pattern: h.timing_pattern,
        lab: h.lab,
        follow_up_date: h.follow_up_date
      }))
    };

    return sendSuccess(res, STATUS_CODES.OK, 'Patient facts retrieved', { patient });
  } catch (error) {
    next(error);
  }
};

const getDoctors = async (req, res, next) => {
  try {
    const [doctors] = await pool.query(`
      SELECT u.id, u.name, u.role,
        (SELECT a.specialization FROM appointments a WHERE a.doctor_id = u.id ORDER BY a.id DESC LIMIT 1) as specialization
      FROM users u 
      WHERE u.role = "doctor" AND u.is_deleted = 0
    `);
    return sendSuccess(res, STATUS_CODES.OK, 'Doctors fetched successfully.', { 
       doctors: doctors.map(d => ({ ...d, specialty: d.specialization || 'Medical Specialist' })) 
    });
  } catch (error) {
    next(error);
  }
};

const getStaff = async (req, res, next) => {
  try {
    const [doctors] = await pool.query(`
      SELECT u.id, u.name, u.role, u.updated_at, u.status,
        (SELECT a.specialization FROM appointments a WHERE a.doctor_id = u.id ORDER BY a.id DESC LIMIT 1) as specialization
      FROM users u 
      WHERE u.role = "doctor" AND u.is_deleted = 0
    `);
    const [preExaminers] = await pool.query('SELECT id, name, role, updated_at, status FROM users WHERE (role = "pre_examiner" OR role = "pre-examiner" OR role = "pre examiner") AND is_deleted = 0');
    return sendSuccess(res, STATUS_CODES.OK, 'Staff fetched successfully.', { 
       Doctors: doctors.map(d => ({ ...d, specialty: d.specialization || 'Medical Specialist', status: d.status || 'Available', room: d.specialization ? 'Consultation Room ' : 'Consultation', lastSeen: d.updated_at })), 
       'Pre-Examiners': preExaminers.map(p => ({ ...p, specialty: p.role ? p.role.replace('_', ' ') : 'Pre-Examiner', status: p.status || 'Available', room: 'Diagnostic Bay', lastSeen: p.updated_at }))
    });
  } catch (error) {
    next(error);
  }
};

const getIndiaStates = async (req, res, next) => {
  try {
    // High-fidelity external clinical API pulse
    const response = await fetch('https://raw.githubusercontent.com/nshntarora/Indian-Cities-JSON/master/cities.json');
    const allCities = await response.json();

    // Grouping archival identifiers by state
    const statesMap = {};
    allCities.forEach(city => {
      const stateName = city.state;
      if (!statesMap[stateName]) {
        statesMap[stateName] = [];
      }
      if (!statesMap[stateName].includes(city.name)) {
        statesMap[stateName].push(city.name);
      }
    });

    // Formatting for high-fidelity clinical View
    const states = Object.keys(statesMap).sort().map(state => ({
      name: state,
      cities: statesMap[state].sort()
    }));

    return sendSuccess(res, STATUS_CODES.OK, 'External India demographic data synchronized successfully.', { states });
  } catch (error) {
    console.error('External API failure:', error.message);
    // Clinical fallback pulse to ensure Timur-accurate registry interaction if external fails
    const fallbackStates = [
      { name: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'] },
      { name: 'Delhi', cities: ['New Delhi', 'Rohini', 'Dwarka'] },
      { name: 'Karnataka', cities: ['Bengaluru', 'Mysuru', 'Mangaluru'] }
    ];
    return sendSuccess(res, STATUS_CODES.OK, 'Clinical fallback demographic data archived.', { states: fallbackStates });
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await ReceptionModel.getStaffCounts();
    return sendSuccess(res, STATUS_CODES.OK, 'Dashboard stats fetched successfully.', { stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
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
};
