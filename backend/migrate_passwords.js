const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function fix() {
  try {
    // 1. Alter table (ignore Error if column exists)
    console.log('Adding is_deleted column...');
    try {
      await pool.query('ALTER TABLE users ADD COLUMN is_deleted BOOLEAN DEFAULT 0');
      console.log('✅ Column added.');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ Column already exists.');
      } else {
        throw e;
      }
    }

    // 2. Hash existing plaintext passwords
    const [users] = await pool.query('SELECT id, email, password FROM users');
    
    for (const user of users) {
      const p = user.password;
      // Bcrypt hash regex: $2[abxy]$[0-9]{2}$[A-Za-z0-9./]{53}
      const isAlreadyHashed = p.startsWith('$2a$') || p.startsWith('$2b$') || p.startsWith('$2y$');

      if (!isAlreadyHashed) {
        console.log(`Hashing plaintext password for ${user.email}...`);
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(p, salt);
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hash, user.id]);
        console.log(`✅ ${user.email} updated.`);
      } else {
        console.log(`ℹ️ ${user.email} already hashed.`);
      }
    }
    
    console.log('\n--- Migration complete ---');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

fix();
