const { pool } = require('./config/db');

async function alter() {
  try {
    console.log('Adding phone column...');
    try {
      await pool.query('ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL AFTER name');
      console.log('✅ Column added.');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ Column already exists.');
      } else {
        throw e;
      }
    }
    
    // Also make email optional
    await pool.query('ALTER TABLE users MODIFY COLUMN email VARCHAR(150) DEFAULT NULL');
    console.log('✅ Email modified.');

    process.exit(0);
  } catch (error) {
    console.error('Error altering table:', error.message);
    process.exit(1);
  }
}

alter();
