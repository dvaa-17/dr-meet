const { pool } = require('./config/db');

async function seedMedicalStatus() {
  try {
    console.log('--- Seeding Medical Status for Patients ---');
    
    // Get all patients
    const [patients] = await pool.query('SELECT id, name FROM users WHERE role = "patient"');
    
    if (patients.length === 0) {
      console.log('⚠️ No patients found. Register a patient first.');
      process.exit(0);
    }

    for (const patient of patients) {
       // Check if entry exists
       const [existing] = await pool.query('SELECT id FROM medical_status WHERE patient_id = ?', [patient.id]);
       if (existing.length === 0) {
          console.log(`📝 Seeding medical status for ${patient.name} (ID: ${patient.id})`);
          await pool.query(`
            INSERT INTO medical_status (
              patient_id, temperature, heart_rate, bp, oxygen_saturation, 
              body_weight, height, hair_condition, hair_color, pattern_stage, 
              blood_group, glucose_level, blood_count, blood_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            patient.id, 
            36.5 + (Math.random() * 1.0), // Temperature
            72 + Math.floor(Math.random() * 10), // Heart Rate
            '120/80', 
            98, 
            70.5, 
            175.0,
            'Healthy, minimal shedding',
            'Black',
            'Stage 1',
            'O+',
            95.0,
            'Normal',
            'Fit for Treatment'
          ]);
       }
    }

    console.log('✅ Medical status seeding completed for all patients.');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error.message);
    process.exit(1);
  }
}

seedMedicalStatus();
