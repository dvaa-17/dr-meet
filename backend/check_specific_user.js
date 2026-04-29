const { pool } = require('./config/db');

async function check() {
  const [rows] = await pool.query('SELECT email, role, password, is_deleted FROM users WHERE email = ?', ['doctor@drmeet.com']);
  console.log('\n--- Target User ---');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

check();
