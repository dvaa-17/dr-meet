const { pool } = require('../backend/config/db');

async function check() {
  try {
    const [rows] = await pool.query("SHOW INDEX FROM medical_status");
    console.log(JSON.stringify(rows, null, 2));
    const [cols] = await pool.query("DESCRIBE medical_status");
    console.log(JSON.stringify(cols, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

check();
