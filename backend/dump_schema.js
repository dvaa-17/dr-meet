const { pool } = require('./config/db');

async function check() {
  const [desc] = await pool.query('DESCRIBE users');
  desc.forEach(f => console.log(`${f.Field}: ${f.Type} (Null: ${f.Null}, Default: ${f.Default})`));
  process.exit(0);
}

check();
