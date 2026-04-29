const { pool } = require('./config/db');

async function checkJohn() {
  const [rows] = await pool.query('SELECT id, name, role FROM users WHERE name LIKE ?', ['%John Doe%']);
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

checkJohn();
