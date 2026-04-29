const { pool } = require('./config/db');

async function recreateAppointments() {
  try {
    console.log('--- Cleaning Up Appointments Schema ---');
    
    // Drop table if exists to apply new schema
    await pool.query('DROP TABLE IF EXISTS appointments');
    console.log('✅ Old appointments table cleared.');

    // Recreate with new requested fields
    const sql = `
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        doctor_id INT DEFAULT NULL,
        receptionist_id INT DEFAULT NULL,
        specialist VARCHAR(100) DEFAULT NULL,
        appointment_date DATE NOT NULL,
        appointment_time TIME NOT NULL,
        timing VARCHAR(50) DEFAULT NULL,
        payment_status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
        payment_amount DECIMAL(10, 2) DEFAULT 0.00,
        status ENUM('scheduled', 'checked_in', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled',
        reason TEXT DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (receptionist_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `;
    await pool.query(sql);
    console.log('✅ New appointments table created successfully with Specialist and Payment fields.');

    process.exit(0);
  } catch (error) {
    console.error('Error during schema recreation:', error.message);
    process.exit(1);
  }
}

recreateAppointments();
