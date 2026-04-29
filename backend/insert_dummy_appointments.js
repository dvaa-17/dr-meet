const { pool } = require('./config/db');

async function insertDummyData() {
  try {
    const appointments = [
      {
        patient_id: 7,
        doctor_id: 1,
        receptionist_id: 5,
        specialist: 'Trichologist',
        appointment_date: '2026-04-10',
        appointment_time: '10:30:00',
        timing: 'Morning Slot',
        payment_status: 'paid',
        payment_amount: 500.00,
        status: 'scheduled',
        reason: 'Hair thinning consultation',
        notes: 'Patient requested Dr. Bhatia'
      },
      {
        patient_id: 8,
        doctor_id: 1,
        receptionist_id: 5,
        specialist: 'Dermatologist',
        appointment_date: '2026-04-11',
        appointment_time: '16:00:00',
        timing: 'Evening Slot',
        payment_status: 'pending',
        payment_amount: 500.00,
        status: 'scheduled',
        reason: 'Skin assessment for PRP',
        notes: 'New patient'
      }
    ];

    console.log('--- Initializing Dummy Appointment Data ---');
    
    for (const app of appointments) {
      const { 
        patient_id, doctor_id, receptionist_id, specialist, 
        appointment_date, appointment_time, timing, 
        payment_status, payment_amount, status, reason, notes 
      } = app;
      
      const [result] = await pool.query(
        `INSERT INTO appointments (
          patient_id, doctor_id, receptionist_id, specialist, 
          appointment_date, appointment_time, timing, 
          payment_status, payment_amount, status, reason, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          patient_id, doctor_id, receptionist_id, specialist, 
          appointment_date, appointment_time, timing, 
          payment_status, payment_amount, status, reason, notes
        ]
      );
      console.log(`✅ Appointment #ID-${result.insertId} created for Patient ID-${patient_id}.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error during dummy data creation:', error.message);
    process.exit(1);
  }
}

insertDummyData();
