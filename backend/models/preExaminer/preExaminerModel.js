/**
 * Pre-Examiner Model
 * Handles database operations for pre-examination records.
 */

const { pool } = require('../../config/db');

const PreExaminerModel = {
  createTable: async () => {
    const sql = `
      CREATE TABLE IF NOT EXISTS pre_examinations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        examiner_id INT NOT NULL,
        blood_pressure VARCHAR(20) DEFAULT NULL,
        heart_rate INT DEFAULT NULL,
        temperature DECIMAL(4, 1) DEFAULT NULL,
        weight DECIMAL(5, 2) DEFAULT NULL,
        height DECIMAL(5, 2) DEFAULT NULL,
        symptoms TEXT DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        examination_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (examiner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    await pool.query(sql);
  },

  create: async (data) => {
    const { patient_id, examiner_id, blood_pressure, heart_rate, temperature, weight, height, symptoms, notes } = data;
    const [result] = await pool.query(
      `INSERT INTO pre_examinations (patient_id, examiner_id, blood_pressure, heart_rate, temperature, weight, height, symptoms, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, examiner_id, blood_pressure, heart_rate, temperature, weight, height, symptoms, notes]
    );
    return result;
  },

  findByExaminerId: async (examinerId, date) => {
    let sql = `
      SELECT pe.*, u.name AS patient_name, u.email AS patient_email
      FROM pre_examinations pe
      JOIN users u ON pe.patient_id = u.id
      WHERE pe.examiner_id = ?
    `;
    const params = [examinerId];

    if (date) {
      sql += ` AND DATE(pe.created_at) = ?`;
      params.push(date);
    }

    sql += ` ORDER BY pe.created_at DESC`;
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  findByPatientId: async (patientId) => {
    const sql = `
      SELECT pe.*, u.name AS examiner_name
      FROM pre_examinations pe
      JOIN users u ON pe.examiner_id = u.id
      WHERE pe.patient_id = ?
      ORDER BY pe.created_at DESC
    `;
    const [rows] = await pool.query(sql, [patientId]);
    return rows;
  },

  findById: async (id) => {
    const sql = `
      SELECT pe.*, 
        p.name AS patient_name, p.email AS patient_email,
        e.name AS examiner_name
      FROM pre_examinations pe
      JOIN users p ON pe.patient_id = p.id
      JOIN users e ON pe.examiner_id = e.id
      WHERE pe.id = ?
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * Get medical status for a specific patient
   * @param {number} patientId
   * @returns {Promise<Object|null>}
   */
  async getMedicalStatus(patientId) {
    const query = 'SELECT * FROM medical_status WHERE patient_id = ? ORDER BY created_at DESC LIMIT 1';
    const [rows] = await pool.query(query, [patientId]);
    return rows.length > 0 ? rows[0] : null;
  }
};

module.exports = PreExaminerModel;
