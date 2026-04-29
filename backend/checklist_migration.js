const { pool } = require('./config/db');

async function migrate() {
  try {
    console.log('--- Clinical Checklist Migration ---');
    try {
      await pool.query("ALTER TABLE medical_status ADD COLUMN clinical_checklist JSON DEFAULT NULL AFTER past_history");
      console.log('✅ clinical_checklist column added successfully.');
    } catch (e) {
      if (e.code === 'ER_DUP_COLUMN_NAME') {
        console.log('ℹ️ clinical_checklist column already exists.');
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
