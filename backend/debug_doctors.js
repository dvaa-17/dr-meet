const { pool } = require('./config/db');

async function test() {
  try {
    const [doctors] = await pool.query("SELECT id, name FROM users WHERE role = 'doctor'");
    console.log('Doctors:', doctors);
    
    for (const doc of doctors) {
      const [history] = await pool.query(
        "SELECT id, appointment_date, status FROM appointments WHERE doctor_id = ? AND status = 'completed'",
        [doc.id]
      );
      console.log(`Doctor ${doc.name} (ID: ${doc.id}) History:`, history.length, 'records');
      if (history.length > 0) {
        console.log('Recent 5 records:', history.slice(0, 5));
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

test();
