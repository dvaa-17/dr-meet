const { pool } = require('../config/db');
async function dumpData() {
  try {
    const [rows] = await pool.query('SELECT * FROM medical_status ORDER BY id DESC LIMIT 5');
    console.log(JSON.stringify(rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
dumpData();
