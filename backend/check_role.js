const { pool } = require('./config/db');

async function check() {
  const [rows] = await pool.query('SELECT email, role, password FROM users');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

check();
