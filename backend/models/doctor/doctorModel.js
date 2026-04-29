/**
 * Doctor Model
 * Handles database operations specific to doctor profiles.
 */

const { pool } = require('../../config/db');

const DoctorModel = {
  createTable: async () => {
    const sql = `
      CREATE TABLE IF NOT EXISTS doctor_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        specialization VARCHAR(100) DEFAULT NULL,
        qualification VARCHAR(200) DEFAULT NULL,
        experience_years INT DEFAULT 0,
        license_number VARCHAR(50) DEFAULT NULL,
        consultation_fee DECIMAL(10, 2) DEFAULT 0.00,
        available TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    await pool.query(sql);
  },

  findByUserId: async (userId) => {
    const sql = `
      SELECT dp.*, u.name, u.email
      FROM doctor_profiles dp
      JOIN users u ON dp.user_id = u.id
      WHERE dp.user_id = ?
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows.length > 0 ? rows[0] : null;
  },

  findAll: async () => {
    const sql = `
      SELECT dp.*, u.name, u.email
      FROM doctor_profiles dp
      JOIN users u ON dp.user_id = u.id
      ORDER BY dp.created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  create: async (profileData) => {
    const { user_id, specialization, qualification, experience_years, license_number, consultation_fee } = profileData;
    const [result] = await pool.query(
      `INSERT INTO doctor_profiles (user_id, specialization, qualification, experience_years, license_number, consultation_fee)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, specialization, qualification, experience_years || 0, license_number, consultation_fee || 0]
    );
    return result;
  },

  updateByUserId: async (userId, updates) => {
    const fields = [];
    const values = [];
    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });
    values.push(userId);
    const [result] = await pool.query(
      `UPDATE doctor_profiles SET ${fields.join(', ')} WHERE user_id = ?`,
      values
    );
    return result;
  },
};

module.exports = DoctorModel;
