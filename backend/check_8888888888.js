const { pool } = require('./config/db');

async function check() {
  const [rows] = await pool.query('SELECT phone, email, role, password FROM users WHERE phone = ?', ['8888888888']);
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

check();
