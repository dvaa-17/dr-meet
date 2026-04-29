const { pool } = require('./config/db');

async function createMedicalStatusTable() {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS medical_status (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        temperature VARCHAR(20),
        heart_beat VARCHAR(20),
        bp VARCHAR(20),
        oxygen_saturation VARCHAR(20),
        body_weight VARCHAR(20),
        height VARCHAR(20),
        hair_condition VARCHAR(100),
        hair_color VARCHAR(50),
        pattern_stage VARCHAR(100),
        blood_group VARCHAR(10),
        glucose_level VARCHAR(20),
        blood_count VARCHAR(100),
        blood_status VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `;
    
    await pool.query(query);
    console.log('✅ medical_status table created successfully with patient_id as foreign key.');
    process.exit(0);
  } catch (error) {
    console.error('Error creating table:', error.message);
    process.exit(1);
  }
}

createMedicalStatusTable();
