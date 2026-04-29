const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function update() {
  const phone = '8888888888';
  const pin = '1234';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(pin, salt);
  
  await pool.query('UPDATE users SET password = ? WHERE phone = ?', [hash, phone]);
  console.log(`✅ PIN updated for ${phone} to ${pin}`);
  process.exit(0);
}

update();
