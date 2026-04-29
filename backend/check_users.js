const { pool } = require('./config/db');

async function checkUsers() {
  try {
    const [desc] = await pool.query('DESCRIBE users');
    console.log('--- Table Structure ---');
    desc.forEach(row => console.log(`${row.Field}: ${row.Type}`));
    
    // Fall back to selecting without is_deleted if it's missing to check password format
    const [rows] = await pool.query('SELECT id, email, password FROM users');
    console.log('\n--- Passwords in DB ---');
    rows.forEach(row => console.log(`${row.email}: ${row.password}`));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
