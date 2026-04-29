const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    const pin = '1234';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(pin, salt);

    // Create John Doe Patient
    const [userResult] = await pool.query(
      'INSERT INTO users (name, phone, password, role, sex, security_pin) VALUES (?, ?, ?, ?, ?, ?)',
      ['John Doe', '9999999999', hash, 'patient', 'male', '1234']
    );
    const patientId = userResult.insertId;
    console.log(`✅ Created patient John Doe with ID: ${patientId}`);

    // Add dummy medical status
    await pool.query(
      `INSERT INTO medical_status 
       (patient_id, temperature, heart_beat, bp, oxygen_saturation, body_weight, height, hair_condition, hair_color, pattern_stage, blood_group, glucose_level, blood_count, blood_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patientId, '98.6°F', '72 bpm', '120/80', '98%', '75kg', '178cm', 'Healthy', 'Black', 'Stage 1', 'O+', '95 mg/dL', '5.5 million/mcL', 'Normal']
    );
    console.log(`✅ Added dummy medical data for John Doe (Patient ID: ${patientId})`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
}

seed();
