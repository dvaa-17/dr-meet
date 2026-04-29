const { pool } = require('./config/db');

async function check() {
  const [rows] = await pool.query("SHOW TABLES LIKE 'medical_status'");
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

check();
