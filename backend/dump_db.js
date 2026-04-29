const { pool } = require('./config/db');
require('dotenv').config();

async function dump() {
  const [tables] = await pool.query('SHOW TABLES');
  for (const row of tables) {
    const table = Object.values(row)[0];
    const [cols] = await pool.query(`DESCRIBE ${table}`);
    console.log(`--- ${table} ---`);
    console.table(cols);
  }
  process.exit(0);
}

dump();
