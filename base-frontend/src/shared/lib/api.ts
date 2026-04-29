/**
 * API Utility
 * Handles all backend interactions for Dr. Meet.
 */

const BASE_URL = 'http://localhost:5000/api';

export const api = {




  /**
   * Update User Profile Details
   */
  updateProfile: async (userData: any) => {
    const token = localStorage.getItem('dr_meet_token');
    const response = await fetch(`${BASE_URL}/auth/me`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data.user;
  },

  /**
   * Check User Existence
   */
  checkPhone: async (phone: string) => {
    try {
      const response = await fetch(`${BASE_URL}/auth/check-user?phone=${phone}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Staff member not found');
      return data.data;
    } catch (error: any) {
      console.error('API Check Phone Error:', error.message);
      throw error;
    }
  },

  /**
   * Register a New Patient (Receptionist only)
   */
  registerPatient: async (patientData: {
    name: string;
    phone: string;
    sex: string;
    age: number;
    email?: string;
    dob?: string;
    state?: string;
    city?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    bloodGroup?: string;
  }) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/patient/register`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patientData),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Registration failed');
      return data.data.user;
    } catch (error: any) {
      console.error('API Register Patient Error:', error.message);
      throw error;
    }
  },

  /**
   * Create a New Appointment (Receptionist only)
   */
  createAppointment: async (appointmentData: {
    patient_id: number;
    specialist: string;
    appointment_date: string;
    appointment_time: string;
    timing?: string;
    payment_status?: string;
    payment_amount?: number;
    payment_mode?: string;
    transaction_id?: string;
    doctor_id?: number;
    reason?: string;
    notes?: string;
    bloodGroup?: string;
  }) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/appointment`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Appointment creation failed');
      return data.data.appointment;
    } catch (error: any) {
      console.error('API Create Appointment Error:', error.message);
      throw error;
    }
  },

  /**
   * Get All Appointments (Receptionist only)
   */
  getAppointments: async (params: { today?: boolean; date?: string; from?: string; to?: string; page?: number; limit?: number; onlyCheckedIn?: boolean } = {}) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const query = new URLSearchParams();
      if (params.today) query.append('today', 'true');
      if (params.date) query.append('date', params.date);
      if (params.from) query.append('from', params.from);
      if (params.to) query.append('to', params.to);
      if (params.onlyCheckedIn) query.append('onlyCheckedIn', 'true');
      if (params.page) query.append('page', params.page.toString());
      if (params.limit) query.append('limit', params.limit.toString());
      const queryString = query.toString() ? `?${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/reception/appointments${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch appointments');

      // Return both appointments and authorized pagination metadata
      return {
        appointments: data.data.appointments,
        pagination: data.data.pagination
      };
    } catch (error: any) {
      console.error('API Get Appointments Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Today's Appointments Helper
   */
  getTodayAppointments: async () => {
    const token = localStorage.getItem('dr_meet_token');
    if (!token) throw new Error('No token found');

    const response = await fetch(`${BASE_URL}/reception/appointments?today=true&limit=100`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    if (!data.success) throw new Error(data.message || 'Failed to fetch today\'s appointments');
    return data.data.appointments;
  },

  /**
   * Get Doctors (Receptionist only)
   */
  getDoctors: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/doctors`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Fetch doctors failed');
      return data.data.doctors;
    } catch (error: any) {
      console.error('API Get Doctors Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Current Doctor's Appointments
   */
  getDoctorAppointments: async (date?: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const query = new URLSearchParams();
      if (date) query.append('date', date);
      const queryString = query.toString() ? `&${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/doctor/appointments?t=${Date.now()}${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch doctor appointments');
      return data.data.appointments;
    } catch (error: any) {
      console.error('API Get Doctor Appointments Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Doctor's Practice Analytics
   */
  getAnalytics: async (params: { period?: string } = {}) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const query = new URLSearchParams();
      if (params.period) query.append('period', params.period);
      const queryString = query.toString() ? `?${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/doctor/analytics${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch analytics');
      return data.data;
    } catch (error: any) {
      console.error('API Get Analytics Error:', error.message);
      throw error;
    }
  },

  /**
   * Search Patients (Receptionist only)
   */
  searchPatients: async (query: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/patients/search?q=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Search failed');
      return data.data.patients;
    } catch (error: any) {
      console.error('API Search Patients Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Reception Dashboard Stats
   */
  getReceptionStats: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/dashboard/stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Fetch stats failed');
      return data.data.stats;
    } catch (error: any) {
      console.error('API Get Stats Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Patient Details (Receptionist only)
   */
  getPatientDetails: async (id: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/patient/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch patient details');
      return data.data.patient;
    } catch (error: any) {
      console.error('API Get Patient Details Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Specific Appointment Details (Receptionist only)
   */
  getAppointmentDetails: async (id: string | number) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/appointment/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch appointment details');
      return data.data.appointment;
    } catch (error: any) {
      console.error('API Get Appointment Details Error:', error.message);
      throw error;
    }
  },

  /**
   * Get All Doctors (authenticated users)
   */
  getAllDoctors: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/doctor/all`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch doctors');
      return data.data.doctors;
    } catch (error: any) {
      console.error('API Get Doctors Error:', error.message);
      throw error;
    }
  },

  /**
   * Update Appointment Status (Receptionist only)
   */
  updateAppointmentStatus: async (id: number | string, status: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/appointment/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to update status');
      return data.data.appointment;
    } catch (error: any) {
      console.error('API Update Status Error:', error.message);
      throw error;
    }
  },

  /**
   * Get All Staff (Receptionist only)
   */
  getStaff: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      // Append a cache-buster to ensure high-fidelity real-time pulse synchronization
      const response = await fetch(`${BASE_URL}/reception/staff?t=${Date.now()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch staff');
      return data.data;
    } catch (error: any) {
      console.error('API Get Staff Error:', error.message);
      throw error;
    }
  },

  /**
   * Check User exists (all portals)
   */
  checkUser: async (phone?: string, email?: string, name?: string) => {
    try {
      const query = new URLSearchParams();
      if (phone) query.append('phone', phone);
      if (email) query.append('email', email);
      if (name) query.append('name', name);
      const queryString = query.toString() ? `?${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/auth/check-user${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Verification failed');
      return data.data;
    } catch (error: any) {
      console.error('API Check User Error:', error.message);
      throw error;
    }
  },

  /**
   * Universal Login
   * Authenticates user against backend and stores JWT token.
   */
  login: async (phone: string, pin: string, role?: string) => {
    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, security_pin: pin, role }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token
      localStorage.setItem('dr_meet_token', data.data.token);
      localStorage.setItem('dr_meet_user', JSON.stringify(data.data.user));

      return data.data;
    } catch (error: any) {
      console.error('API Login Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Current User Profile
   */
  getProfile: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch profile');
      }

      return data.data.user;
    } catch (error: any) {
      console.error('API Profile Error:', error.message);
      throw error;
    }
  },

  /**
   * Logout
   */
  logout: () => {
    localStorage.removeItem('dr_meet_token');
    localStorage.removeItem('dr_meet_user');
    window.location.href = '/patient/login';
  },

  /**
   * Get Current Patient Medical Status
   */
  getMedicalStatus: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/patient/medical-status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch medical status');
      }

      return data.data;
    } catch (error: any) {
      console.error('API Medical Status Error:', error.message);
      throw error;
    }
  },
  /**
   * Get Current Patient's Appointments
   */
  getMyAppointments: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/patient/appointments`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch appointments');
      return data.data.appointments;
    } catch (error: any) {
      console.error('API Get My Appointments Error:', error.message);
      throw error;
    }
  },
  /**
   * Get Current Patient's font-[500]
   */
  getMyRecords: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/patient/records`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch records');
      return data.data.records;
    } catch (error: any) {
      console.error('API Get My Records Error:', error.message);
      throw error;
    }
  },
  /**
   * Upload Profile Picture
   */
  uploadProfilePic: async (formData: FormData) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/auth/profile-picture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Upload failed');
      return data.data.profile_pic;
    } catch (error: any) {
      console.error('API Upload Profile Pic Error:', error.message);
      throw error;
    }
  },

  /**
   * Get India States and Cities
   */
  getIndiaStates: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/reception/india/states`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch states');
      return data.data.states;
    } catch (error: any) {
      console.error('API Get India States Error:', error.message);
      throw error;
    }
  },

  /**
   * Get All Patients (shared)
   */
  getAllPatients: async () => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/patient/all`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch patients');
      return data.data.patients;
    } catch (error: any) {
      console.error('API Get All Patients Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Pre-Examiner Queue (Pre-Examiner only)
   */
  getPreExaminerQueue: async (date?: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const url = date ? `${BASE_URL}/pre-examiner/queue?date=${date}` : `${BASE_URL}/pre-examiner/queue`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch queue');
      return data.data.appointments;
    } catch (error: any) {
      console.error('API Get Pre-Examiner Queue Error:', error.message);
      throw error;
    }
  },

  /**
   * Create Examination (Pre-Examiner only)
   */
  createExamination: async (examData: any) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/pre-examiner/examination`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(examData),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to create examination');
      return data.data.examination;
    } catch (error: any) {
      console.error('API Create Examination Error:', error.message);
      throw error;
    }
  },

  /**
   * Get My Examinations (Pre-Examiner only)
   */
  getExaminations: async (date?: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const url = date ? `${BASE_URL}/pre-examiner/examinations?date=${date}` : `${BASE_URL}/pre-examiner/examinations`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch examinations');
      return data.data.examinations;
    } catch (error: any) {
      console.error('API Get Examinations Error:', error.message);
      throw error;
    }
  },

  /**
   * Save Medical Status Checklist (Pre-Examiner only)
   */
  saveMedicalStatus: async (statusData: any) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/pre-examiner/medical-status`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(statusData),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to save medical status');
      return data.data;
    } catch (error: any) {
      console.error('API Save Medical Status Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Medical Status (Pre-Examiner only)
   */
  getPreExaminerMedicalStatus: async (patientId: string | number) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/pre-examiner/medical-status/${patientId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch medical status');
      return data.data.status;
    } catch (error: any) {
      console.error('API Get Pre-Examiner Medical Status Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Patient Appointments (Pre-Examiner only)
   */
  getPreExaminerPatientAppointments: async (patientId: string | number) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/pre-examiner/appointments/${patientId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch patient appointments');
      return data.data.appointments;
    } catch (error: any) {
      console.error('API Get Pre-Examiner Patient Appointments Error:', error.message);
      throw error;
    }
  },

  /**
   * Update Appointment Emergency Status (Pre-Examiner only)
   */
  updateEmergencyStatus: async (appointmentId: number, isEmergency: boolean) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/pre-examiner/emergency`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ appointmentId, isEmergency }),
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to update emergency status');
      return data.data;
    } catch (error: any) {
      console.error('API Update Emergency Status Error:', error.message);
      throw error;
    }
  },
  /**
   * Get Doctor's Financial Data
   */
  getFinances: async (params: { period?: string; date?: string } = {}) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const query = new URLSearchParams();
      if (params.period) query.append('period', params.period);
      if (params.date) query.append('date', params.date);
      const queryString = query.toString() ? `?${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/doctor/finances${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch financial data');
      return data.data;
    } catch (error: any) {
      console.error('API Get Finances Error:', error.message);
      throw error;
    }
  },

  /**
   * Get All Transactions (doctor only)
   */
  getTransactions: async (params: { period?: string; date?: string } = {}) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const query = new URLSearchParams();
      if (params.period) query.append('period', params.period);
      if (params.date) query.append('date', params.date);
      const queryString = query.toString() ? `?${query.toString()}` : '';

      const response = await fetch(`${BASE_URL}/doctor/transactions${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch transactions');
      return data.data.transactions;
    } catch (error: any) {
      console.error('API Get Transactions Error:', error.message);
      throw error;
    }
  },

  /**
   * Get AI Predictions (doctor only)
   */
  getPredictions: async (date?: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const queryString = date ? `?date=${date}` : '';
      const response = await fetch(`${BASE_URL}/doctor/predictions${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch predictions');
      return data.data;
    } catch (error: any) {
      console.error('API Get Predictions Error:', error.message);
      throw error;
    }
  },

  /**
   * Get Patient Finance Detail (doctor only)
   */
  getPatientFinancialData: async (patientId: string) => {
    try {
      const token = localStorage.getItem('dr_meet_token');
      if (!token) throw new Error('No token found');

      const response = await fetch(`${BASE_URL}/doctor/patient-finance/${patientId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to fetch patient finance details');
      return data.data;
    } catch (error: any) {
      console.error('API Get Patient Finance Detail Error:', error.message);
      throw error;
    }
  }
};
