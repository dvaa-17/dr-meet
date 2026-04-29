const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function updateAllPatients() {
  try {
    const pin = '1234';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(pin, salt);
    
    const [result] = await pool.query('UPDATE users SET password = ? WHERE role = ?', [hash, 'patient']);
    console.log(`✅ PIN updated for all ${result.affectedRows} patient(s) to ${pin}`);
    process.exit(0);
  } catch (error) {
    console.error('Error updating patients:', error.message);
    process.exit(1);
  }
}

updateAllPatients();
