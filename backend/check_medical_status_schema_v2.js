const { pool } = require('./config/db');

async function check() {
  try {
    const [rows] = await pool.query("DESCRIBE medical_status");
    rows.forEach(row => {
      console.log(`${row.Field}: ${row.Type}`);
    });
    process.exit(0);
  } catch (err) {
    console.error('Check failed:', err.message);
    process.exit(1);
  }
}

check();
