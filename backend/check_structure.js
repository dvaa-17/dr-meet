const { pool } = require('./config/db');

async function check() {
  const [desc] = await pool.query('DESCRIBE users');
  console.log(JSON.stringify(desc, null, 2));
  process.exit(0);
}

check();
