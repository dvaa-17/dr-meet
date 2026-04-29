const { pool } = require('./config/db');

async function check() {
  try {
    const [rows] = await pool.query("SELECT id, patient_id, appointment_date, is_emergency FROM appointments LIMIT 5");
    console.log('--- Sample Appointments ---');
    console.table(rows);
    process.exit(0);
  } catch (err) {
    console.error('Check failed:', err.message);
    process.exit(1);
  }
}

check();
