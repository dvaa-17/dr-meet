const { pool } = require('./config/db');

async function describe() {
  const [columns] = await pool.query("DESCRIBE users");
  console.log(JSON.stringify(columns, null, 2));
  process.exit(0);
}

describe();
