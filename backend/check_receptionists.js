const { pool } = require('./config/db');

async function checkReceptionists() {
  const [receptionists] = await pool.query("SELECT * FROM users WHERE role = 'reception'");
  console.log(JSON.stringify(receptionists, null, 2));
  process.exit(0);
}

checkReceptionists();
