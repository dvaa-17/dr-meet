const { pool } = require('./config/db');
require('dotenv').config();

async function createDesignation() {
  try {
    // 1. Create table designation
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS designation (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        designation VARCHAR(100) NOT NULL,
        specialization VARCHAR(100) DEFAULT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    await pool.query(createTableSql);
    console.log('Designation table created successfully.');

    // 2. Fetch doctors and their specializations from appointments
    const [doctors] = await pool.query(`
      SELECT DISTINCT doctor_id, specialization 
      FROM appointments 
      WHERE doctor_id IS NOT NULL 
      AND specialization IS NOT NULL
    `);

    // 3. Insert designations for doctors
    for (const doc of doctors) {
      await pool.query(`
        INSERT INTO designation (user_id, designation, specialization)
        VALUES (?, 'Doctor', ?)
        ON DUPLICATE KEY UPDATE designation = 'Doctor', specialization = ?
      `, [doc.doctor_id, doc.specialization, doc.specialization]);
    }

    // 4. Handle other staff roles from users table
    const [staff] = await pool.query(`
      SELECT id, role 
      FROM users 
      WHERE role IN ('reception', 'pre-examiner')
    `);

    for (const s of staff) {
      const designationLabel = s.role === 'reception' ? 'Receptionist' : 'Pre-Examiner';
      await pool.query(`
        INSERT INTO designation (user_id, designation)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE designation = ?
      `, [s.id, designationLabel, designationLabel]);
    }

    console.log('Designation records synchronized.');
    process.exit(0);
  } catch (error) {
    console.error('Error creating/populating designation table:', error.message);
    process.exit(1);
  }
}

createDesignation();
