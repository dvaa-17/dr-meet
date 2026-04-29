const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function standardizeAllUsers() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash('1234', salt);

    // Update ALL users to have password '1234' (hashed) and security_pin '1234' (for reference if needed)
    const [result] = await pool.query(
      'UPDATE users SET password = ?, security_pin = ?',
      [hashedPin, '1234']
    );

    console.log(`✅ Standardized credentials for ${result.affectedRows} users.`);
    process.exit(0);
  } catch (error) {
    console.error('Error standardizing users:', error.message);
    process.exit(1);
  }
}

standardizeAllUsers();
