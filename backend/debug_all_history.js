const { pool } = require('./config/db');

async function test() {
  try {
    const [history] = await pool.query(
      "SELECT id, appointment_date, status FROM appointments WHERE doctor_id = 3 AND status = 'completed' ORDER BY appointment_date DESC"
    );
    console.log('All completed history for Durva:');
    history.forEach(r => {
      const d = new Date(r.appointment_date);
      console.log(`ID: ${r.id}, DB Date: ${r.appointment_date}, Parsed IST: ${d.toLocaleString('en-IN', {timeZone: 'Asia/Kolkata'})}, Label US: ${d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata'})}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

test();
