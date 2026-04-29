const { pool } = require('./config/db');

async function test() {
  try {
    const [rows] = await pool.query("SELECT id, appointment_date, created_at, status FROM appointments WHERE status = 'completed' LIMIT 10");
    console.log(JSON.stringify(rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

test();
