const { pool } = require('./config/db');

async function checkTables() {
  try {
    const [rows] = await pool.query('SHOW TABLES');
    console.log('Database Name:', process.env.DB_NAME);
    console.log('--- Current Tables in Database ---');
    rows.forEach(row => {
       console.log(Object.values(row)[0]);
    });
    process.exit(0);
  } catch (error) {
    console.error('Error checking tables:', error.message);
    process.exit(1);
  }
}

checkTables();
