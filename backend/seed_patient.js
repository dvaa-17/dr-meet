const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    const email = 'patient@drmeet.com';
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    await pool.query(
      'INSERT INTO users (name, email, password, role, sex, age) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password = ?',
      ['Alice Patient', email, hash, 'patient', 'female', 25, hash]
    );
    console.log(`✅ Patient seeded: ${email} / ${password}`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding patient:', error.message);
    process.exit(1);
  }
}

seed();
