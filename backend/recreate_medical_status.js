const { pool } = require('./config/db');

async function recreateMedicalStatus() {
  try {
    const [dbResult] = await pool.query('SELECT DATABASE()');
    const dbName = dbResult[0]['DATABASE()'];
    console.log('✅ Connected to database: ' + dbName);
    
    // Explicitly select the database just in case
    await pool.query('USE ' + dbName);

    // Drop table if exists
    await pool.query('DROP TABLE IF EXISTS medical_status');
    console.log('✅ Old medical_status table cleared.');

    // Create table (specialized fields)
    const sql = `
      CREATE TABLE medical_status (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        temperature DECIMAL(4, 1) DEFAULT NULL,
        heart_rate INT DEFAULT NULL,
        bp VARCHAR(20) DEFAULT NULL,
        oxygen_saturation INT DEFAULT NULL,
        body_weight DECIMAL(5, 2) DEFAULT NULL,
        height DECIMAL(5, 2) DEFAULT NULL,
        hair_condition VARCHAR(100) DEFAULT NULL,
        hair_color VARCHAR(50) DEFAULT NULL,
        pattern_stage VARCHAR(50) DEFAULT NULL,
        blood_group VARCHAR(10) DEFAULT NULL,
        glucose_level DECIMAL(5, 2) DEFAULT NULL,
        blood_count VARCHAR(255) DEFAULT NULL,
        blood_status VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    await pool.query(sql);
    console.log('✅ Specialized medical_status table created successfully.');

    // Check if it exists
    const [rows] = await pool.query('SHOW TABLES LIKE "medical_status"');
    if (rows.length > 0) {
       console.log('✅ table medical_status IS PRESENT in the database.');
    } else {
       console.error('❌ Table creation reported success but table is MISSING.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error during specialized medical_status recreation:', error.message);
    process.exit(1);
  }
}

recreateMedicalStatus();
