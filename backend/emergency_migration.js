const { pool } = require('./config/db');

async function migrate() {
  try {
    console.log('--- Emergency Migration ---');
    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN is_emergency TINYINT(1) DEFAULT 0");
      console.log('✅ is_emergency column added successfully.');
    } catch (e) {
      if (e.code === 'ER_DUP_COLUMN_NAME') {
        console.log('ℹ️ is_emergency column already exists.');
      } else {
        throw e;
      }
    }
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
