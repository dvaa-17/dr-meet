const { pool } = require('./config/db');

async function seedAll() {
  try {
    const [patients] = await pool.query('SELECT id FROM users WHERE role = ?', ['patient']);
    
    for (const p of patients) {
      // Check if already exist
      const [existing] = await pool.query('SELECT * FROM medical_status WHERE patient_id = ?', [p.id]);
      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO medical_status 
           (patient_id, temperature, heart_beat, bp, oxygen_saturation, body_weight, height, hair_condition, hair_color, pattern_stage, blood_group, glucose_level, blood_count, blood_status) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [p.id, '98.5°F', '74 bpm', '118/78', '99%', '68kg', '175cm', 'Good', 'Dark Brown', 'Stable', 'A+', '92 mg/dL', '5.2 million/mcL', 'Stable']
        );
        console.log(`✅ Added dummy medical data for patient ID: ${p.id}`);
      }
    }
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
}

seedAll();
