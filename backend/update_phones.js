const { pool } = require('./config/db');

async function updatePhones() {
  try {
    const mappings = [
      { email: 'durva@gmail.com', phone: '9999999999' },
      { email: 'patient@drmeet.com', phone: '8888888888' },
      { email: 'hrashikesh@immersive.com', phone: '7777777777' },
      { email: 'chrish@meet.com', phone: '6666666666' },
      { email: 'doctor@drmeet.com', phone: '5555555555' }
    ];

    for (const m of mappings) {
      await pool.query('UPDATE users SET phone = ? WHERE email = ?', [m.phone, m.email]);
      console.log(`✅ Updated ${m.email} with phone ${m.phone}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error updating phones:', error.message);
    process.exit(1);
  }
}

updatePhones();
