const { pool } = require('./config/db');

async function check() {
  const [rows] = await pool.query('SELECT name, email, role, password, is_deleted FROM users WHERE email = ?', ['patient@drmeet.com']);
  console.log('\n--- Target Patient ---');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

check();
