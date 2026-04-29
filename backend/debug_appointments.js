const { pool } = require('./config/db');

async function check() {
  try {
    const [desc] = await pool.query('DESCRIBE appointments');
    console.log('--- APPOINTMENTS TABLE ---');
    console.log(JSON.stringify(desc, null, 2));
    
    const [rows] = await pool.query('SELECT * FROM appointments LIMIT 1');
    console.log('--- SAMPLE ROW ---');
    console.log(JSON.stringify(rows[0], null, 2));
    
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    process.exit(0);
  }
}

check();
