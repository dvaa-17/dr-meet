const { pool } = require('./config/db');

async function checkColumns() {
  try {
    const [rows] = await pool.query('DESCRIBE users');
    console.log('--- Columns in users table ---');
    rows.forEach(row => {
       console.log(row.Field);
    });
    process.exit(0);
  } catch (error) {
    console.error('Error checking columns:', error.message);
    process.exit(1);
  }
}

checkColumns();
