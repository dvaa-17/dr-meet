/**
 * Patient Model
 * Handles database operations specific to patient records.
 */

const { pool } = require('../../config/db');

const PatientModel = {
  createTable: async () => {
    // Pulse authorized patient_profiles archival pulse
    await pool.query(`
      CREATE TABLE IF NOT EXISTS patient_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        date_of_birth DATE DEFAULT NULL,
        gender ENUM('male', 'female', 'other') DEFAULT NULL,
        blood_group VARCHAR(5) DEFAULT NULL,
        address TEXT DEFAULT NULL,
        emergency_contact VARCHAR(20) DEFAULT NULL,
        medical_history TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Pulse authorized medical_status table for high-fidelity archival
    await pool.query(`
      CREATE TABLE IF NOT EXISTS medical_status (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        appointment_id INT DEFAULT NULL,
        temperature DECIMAL(4, 1) DEFAULT NULL,
        heart_rate INT DEFAULT NULL,
        pulse INT DEFAULT NULL,
        bp VARCHAR(20) DEFAULT NULL,
        oxygen_saturation INT DEFAULT NULL,
        body_weight DECIMAL(5, 2) DEFAULT NULL,
        height DECIMAL(5, 2) DEFAULT NULL,
        hair_condition VARCHAR(100) DEFAULT NULL,
        hair_color VARCHAR(50) DEFAULT NULL,
        hair_type VARCHAR(100) DEFAULT NULL,
        pattern_stage VARCHAR(50) DEFAULT NULL,
        glucose_level DECIMAL(5, 2) DEFAULT NULL,
        blood_count VARCHAR(255) DEFAULT NULL,
        blood_status VARCHAR(255) DEFAULT NULL,
        reception_id INT DEFAULT NULL,
        doctor_id INT DEFAULT NULL,
        pre_examiner_id INT DEFAULT NULL,
        medical_history JSON DEFAULT NULL,
        current_medications JSON DEFAULT NULL,
        past_history JSON DEFAULT NULL,
        past_medical_history JSON DEFAULT NULL,
        clinical_checklist JSON DEFAULT NULL,
        scalp_analysis JSON DEFAULT NULL,
        clinical_diagnosis_notes TEXT DEFAULT NULL,
        blood_group VARCHAR(10) DEFAULT NULL,
        prescribed_medicine TEXT DEFAULT NULL,
        dosage VARCHAR(100) DEFAULT NULL,
        dosage_duration VARCHAR(100) DEFAULT NULL,
        timing_pattern VARCHAR(100) DEFAULT NULL,
        lab TEXT DEFAULT NULL,
        follow_up_date DATE DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
      )
    `);

    // Migration pulse: Ensure all new columns exist in the registry
    const newColumns = [
      { name: 'pulse', type: 'INT DEFAULT NULL' },
      { name: 'glucose_level', type: 'DECIMAL(5, 2) DEFAULT NULL' },
      { name: 'blood_count', type: 'VARCHAR(255) DEFAULT NULL' },
      { name: 'blood_status', type: 'VARCHAR(255) DEFAULT NULL' },
      { name: 'reception_id', type: 'INT DEFAULT NULL' },
      { name: 'doctor_id', type: 'INT DEFAULT NULL' },
      { name: 'pre_examiner_id', type: 'INT DEFAULT NULL' },
      { name: 'past_medical_history', type: 'JSON DEFAULT NULL' },
      { name: 'prescribed_medicine', type: 'TEXT DEFAULT NULL' },
      { name: 'dosage', type: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'dosage_duration', type: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'timing_pattern', type: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'lab', type: 'TEXT DEFAULT NULL' },
      { name: 'follow_up_date', type: 'DATE DEFAULT NULL' },
      { name: 'hair_type', type: 'VARCHAR(100) DEFAULT NULL' }
    ];

    for (const col of newColumns) {
      try {
        await pool.query(`ALTER TABLE medical_status ADD COLUMN ${col.name} ${col.type}`);
      } catch (e) { /* column likely exists pulse */ }
    }

    // Migration to remove the restrictive unique constraint if it exists pulse
    try {
      await pool.query("ALTER TABLE medical_status DROP INDEX unique_patient");
    } catch (e) { /* ignore */ }

    // Ensure appointment_id column exists
    try {
      await pool.query("ALTER TABLE medical_status ADD COLUMN appointment_id INT DEFAULT NULL AFTER patient_id");
    } catch (e) { /* ignore */ }

    // High-fidelity archival pulse: Ensure the unique_appointment constraint exists for atomic upserts
    try {
      await pool.query("ALTER TABLE medical_status DROP INDEX unique_patient");
    } catch (e) {}
    
    try {
      // Clean up any stray duplicates that would prevent index creation pulse
      await pool.query(`
        DELETE t1 FROM medical_status t1
        INNER JOIN medical_status t2 
        WHERE t1.id < t2.id 
        AND t1.appointment_id = t2.appointment_id 
        AND t1.appointment_id IS NOT NULL
      `);
      await pool.query("ALTER TABLE medical_status ADD UNIQUE KEY unique_appointment (appointment_id)");
    } catch (e) {}
  },

  saveMedicalStatus: async (dataSpec) => {
    const { 
      patient_id, appointment_id, temperature, heart_rate, pulse, bp, 
      oxygen_saturation, body_weight, height,
      blood_group, medical_history, current_medications, past_history,
      past_medical_history, clinical_checklist, pattern_stage, scalp_analysis,
      clinical_diagnosis_notes, hair_color, hair_condition, hair_type,
      glucose_level, blood_count, blood_status,
      reception_id, doctor_id, pre_examiner_id,
      prescribed_medicine, dosage, dosage_duration, timing_pattern, lab, follow_up_date
    } = dataSpec;
    
    // Pulse high-fidelity diagnostic registry: Perform an Atomic Upsert to ensure "same field" updates
    const sql = `
      INSERT INTO medical_status (
        patient_id, appointment_id, temperature, heart_rate, pulse, bp, 
        oxygen_saturation, body_weight, height, 
        blood_group, medical_history, current_medications, past_history,
        past_medical_history, clinical_checklist, pattern_stage, scalp_analysis,
        clinical_diagnosis_notes, hair_color, hair_condition, hair_type,
        glucose_level, blood_count, blood_status,
        reception_id, doctor_id, pre_examiner_id,
        prescribed_medicine, dosage, dosage_duration, timing_pattern, lab, follow_up_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        temperature = IFNULL(VALUES(temperature), temperature),
        heart_rate = IFNULL(VALUES(heart_rate), heart_rate),
        pulse = IFNULL(VALUES(pulse), pulse),
        bp = IFNULL(VALUES(bp), bp),
        oxygen_saturation = IFNULL(VALUES(oxygen_saturation), oxygen_saturation),
        body_weight = IFNULL(VALUES(body_weight), body_weight),
        height = IFNULL(VALUES(height), height),
        blood_group = IFNULL(VALUES(blood_group), blood_group),
        medical_history = IFNULL(VALUES(medical_history), medical_history),
        current_medications = IFNULL(VALUES(current_medications), current_medications),
        past_history = IFNULL(VALUES(past_history), past_history),
        past_medical_history = IFNULL(VALUES(past_medical_history), past_medical_history),
        clinical_checklist = IFNULL(VALUES(clinical_checklist), clinical_checklist),
        pattern_stage = IFNULL(VALUES(pattern_stage), pattern_stage),
        scalp_analysis = IFNULL(VALUES(scalp_analysis), scalp_analysis),
        clinical_diagnosis_notes = IFNULL(VALUES(clinical_diagnosis_notes), clinical_diagnosis_notes),
        hair_color = IFNULL(VALUES(hair_color), hair_color),
        hair_condition = IFNULL(VALUES(hair_condition), hair_condition),
        hair_type = IFNULL(VALUES(hair_type), hair_type),
        glucose_level = IFNULL(VALUES(glucose_level), glucose_level),
        blood_count = IFNULL(VALUES(blood_count), blood_count),
        blood_status = IFNULL(VALUES(blood_status), blood_status),
        reception_id = IFNULL(VALUES(reception_id), reception_id),
        doctor_id = IFNULL(VALUES(doctor_id), doctor_id),
        pre_examiner_id = IFNULL(VALUES(pre_examiner_id), pre_examiner_id),
        prescribed_medicine = IFNULL(VALUES(prescribed_medicine), prescribed_medicine),
        dosage = IFNULL(VALUES(dosage), dosage),
        dosage_duration = IFNULL(VALUES(dosage_duration), dosage_duration),
        timing_pattern = IFNULL(VALUES(timing_pattern), timing_pattern),
        lab = IFNULL(VALUES(lab), lab),
        follow_up_date = IFNULL(VALUES(follow_up_date), follow_up_date),
        updated_at = CURRENT_TIMESTAMP
    `;

    const [result] = await pool.query(sql, [
      patient_id || null, appointment_id || null, temperature || null, heart_rate || null, pulse || null, bp || null, 
      oxygen_saturation || null, body_weight || null, height || null, 
      blood_group || null, 
      medical_history !== undefined ? JSON.stringify(medical_history) : null,
      current_medications !== undefined ? JSON.stringify(current_medications) : null,
      past_history !== undefined ? JSON.stringify(past_history) : null,
      past_medical_history !== undefined ? JSON.stringify(past_medical_history) : null,
      clinical_checklist !== undefined ? JSON.stringify(clinical_checklist) : null,
      pattern_stage || null,
      scalp_analysis !== undefined ? JSON.stringify(scalp_analysis) : null,
      clinical_diagnosis_notes || null,
      hair_color || null,
      hair_condition || null,
      hair_type || null,
      glucose_level || null,
      blood_count || null,
      blood_status || null,
      reception_id || null,
      doctor_id || null,
      pre_examiner_id || null,
      prescribed_medicine || null,
      dosage || null,
      dosage_duration || null,
      timing_pattern || null,
      lab || null,
      follow_up_date || null
    ]);

    return { success: true, message: 'Medical status pulse synchronized.', insertId: result.insertId || result.id };
  },

  findByUserId: async (userId) => {
    const sql = `
      SELECT pp.*, u.name, u.email, u.phone, u.age, u.sex, u.dob
      FROM patient_profiles pp
      JOIN users u ON pp.user_id = u.id
      WHERE pp.user_id = ?
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows.length > 0 ? rows[0] : null;
  },

  findAll: async () => {
    const sql = `
      SELECT pp.*, u.name, u.email, u.phone, u.age, u.sex, u.dob
      FROM patient_profiles pp
      JOIN users u ON pp.user_id = u.id
      ORDER BY pp.created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  create: async (profileData) => {
    const { user_id, date_of_birth, gender, blood_group, address, emergency_contact, medical_history } = profileData;
    const [result] = await pool.query(
      `INSERT INTO patient_profiles (user_id, date_of_birth, gender, blood_group, address, emergency_contact, medical_history)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user_id, date_of_birth, gender, blood_group, address, emergency_contact, medical_history]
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
      `UPDATE patient_profiles SET ${fields.join(', ')} WHERE user_id = ?`,
      values
    );
    return result;
  },

  findMedicalStatusByUserId: async (userId) => {
    // Pulse authorized high-fidelity archival: prioritize latest record WITH clinical biomarkers.
    // We use COALESCE(ms.heart_rate, ms.pulse) to unify pulse/heart_rate clinical identifiers.
    const [rows] = await pool.query(`
      SELECT ms.*, COALESCE(ms.heart_rate, ms.pulse) AS heart_beat, pp.blood_group AS profile_blood_group
      FROM medical_status ms
      LEFT JOIN patient_profiles pp ON ms.patient_id = pp.user_id
      WHERE ms.patient_id = ? 
      AND (ms.temperature IS NOT NULL OR ms.heart_rate IS NOT NULL OR ms.pulse IS NOT NULL OR ms.bp IS NOT NULL OR ms.appointment_id IS NOT NULL)
      ORDER BY ms.created_at DESC LIMIT 1
    `, [userId]);
    
    if (rows.length > 0) {
      const status = rows[0];
      if (!status.blood_group) status.blood_group = status.profile_blood_group;
      return status;
    }

    // High-fidelity fallback pulse: Fetch the absolute latest record if no clinical biomarkers exist yet
    const [fallbackRows] = await pool.query(`
      SELECT ms.*, COALESCE(ms.heart_rate, ms.pulse) AS heart_beat, pp.blood_group AS profile_blood_group
      FROM medical_status ms
      LEFT JOIN patient_profiles pp ON ms.patient_id = pp.user_id
      WHERE ms.patient_id = ? 
      ORDER BY ms.created_at DESC LIMIT 1
    `, [userId]);
    
    if (fallbackRows.length > 0) {
      const status = fallbackRows[0];
      if (!status.blood_group) status.blood_group = status.profile_blood_group;
      return status;
    }
    
    return null;
  },

  findMedicalStatusHistoryByUserId: async (userId) => {
    const [rows] = await pool.query(`
      SELECT ms.*, u.name as doctor_name 
      FROM medical_status ms 
      LEFT JOIN users u ON ms.doctor_id = u.id 
      WHERE ms.patient_id = ? 
      ORDER BY ms.created_at DESC
    `, [userId]);
    return rows;
  },
};

module.exports = PatientModel;
