/**
 * Reception Model
 * Handles database operations for appointment management.
 */

const { pool } = require('../../config/db');

const ReceptionModel = {
  createTable: async () => {
    const sql = `
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT DEFAULT NULL,
        doctor_id INT DEFAULT NULL,
        specialization VARCHAR(100) DEFAULT NULL,
        appointment_timings VARCHAR(50) DEFAULT NULL,
        appointment_date DATE NOT NULL,
        payment_amount DECIMAL(10, 2) DEFAULT 0.00,
        payment_mode VARCHAR(50) DEFAULT NULL,
        transaction_id VARCHAR(100) DEFAULT NULL,
        blood_group VARCHAR(10) DEFAULT NULL,
        is_emergency TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `;
    await pool.query(sql);

    // Migration to ensure the new field names are present if table already existed
    try {
      await pool.query("ALTER TABLE appointments CHANGE COLUMN appointment_time appointment_timings VARCHAR(50)");
    } catch (e) { /* ignore */ }
    
    try {
      await pool.query("ALTER TABLE appointments CHANGE COLUMN specialist specialization VARCHAR(100)");
    } catch (e) { /* ignore */ }
    
    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN payment_mode VARCHAR(50)");
    } catch (e) { /* ignore */ }

    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN transaction_id VARCHAR(100)");
    } catch (e) { /* ignore */ }

    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN blood_group VARCHAR(10) DEFAULT NULL");
    } catch (e) { /* ignore */ }

    try {
      await pool.query(`
        UPDATE appointments a
        LEFT JOIN patient_profiles pp ON pp.user_id = a.patient_id
        LEFT JOIN medical_status ms ON ms.patient_id = a.patient_id
        SET a.blood_group = COALESCE(NULLIF(a.blood_group, ''), pp.blood_group, ms.blood_group)
        WHERE a.blood_group IS NULL OR a.blood_group = ''
      `);
    } catch (e) { /* ignore */ }

    // Migration to ensure the is_emergency field is present
    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN is_emergency TINYINT(1) DEFAULT 0");
    } catch (e) { /* ignore if already exists */ }

    // Add reason and notes migrations
    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN reason VARCHAR(255) DEFAULT NULL");
    } catch (e) { /* ignore */ }

    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN notes TEXT DEFAULT NULL");
    } catch (e) { /* ignore */ }

    // Synchronize high-fidelity lifecycle status biomarker
    try {
      await pool.query("ALTER TABLE appointments ADD COLUMN status ENUM('scheduled', 'checked_in', 'in_progress', 'pre-exam-completed', 'completed', 'cancelled') DEFAULT 'scheduled'");
    } catch (e) { /* ignore */ }

    console.log('✅ Appointments table verified in medical registry');
  },

  updateEmergencyStatus: async (id, isEmergency) => {
    // Synchronize high-fidelity interaction pulse for medicinal emergency identification
    const status = isEmergency ? 1 : 0;
    const [result] = await pool.query(
      "UPDATE appointments SET is_emergency = ? WHERE id = ?",
      [status, id]
    );
    return result;
  },

  create: async (data) => {
    let { 
      doctor_id, 
      specialization,
      appointment_date, 
      appointment_timings, 
      payment_amount,
      payment_mode,
      transaction_id,
      blood_group
    } = data;
    
    // Auto-sync specialization from designation table for doctors
    if (doctor_id) {
      try {
        const [rows] = await pool.query("SELECT specialization FROM designation WHERE user_id = ?", [doctor_id]);
        if (rows.length > 0 && rows[0].specialization) {
          specialization = rows[0].specialization;
        }
      } catch (e) {
        console.error('Designation lookup failed, using provided specialization:', e);
      }
    }

    let resolvedBloodGroup = blood_group || null;
    if (!resolvedBloodGroup && data.patient_id) {
      try {
        const [profileRows] = await pool.query(
          "SELECT blood_group FROM patient_profiles WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
          [data.patient_id]
        );
        resolvedBloodGroup = profileRows?.[0]?.blood_group || null;
      } catch (e) {
        console.error('Patient profile blood group lookup failed:', e);
      }
    }

    if (!resolvedBloodGroup && data.patient_id) {
      try {
        const [statusRows] = await pool.query(
          "SELECT blood_group FROM medical_status WHERE patient_id = ? AND blood_group IS NOT NULL ORDER BY created_at DESC LIMIT 1",
          [data.patient_id]
        );
        resolvedBloodGroup = statusRows?.[0]?.blood_group || null;
      } catch (e) {
        console.error('Medical status blood group lookup failed:', e);
      }
    }
    
    const [result] = await pool.query(
      `INSERT INTO appointments (
        patient_id, doctor_id, specialization, 
        appointment_date, appointment_timings, 
        payment_amount, payment_mode, transaction_id, blood_group,
        reason, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.patient_id, doctor_id, specialization, 
        appointment_date, appointment_timings, 
        payment_amount, payment_mode, transaction_id, resolvedBloodGroup,
        data.reason || null, data.notes || null
      ]
    );
    return result;
  },

  findAll: async (options = {}) => {
    const { today, date, from, to, page = 1, limit = 50 } = options; 
    const offset = (Math.max(1, page) - 1) * limit;

    // Ensure all date filters anchor on the specific local date passed from the frontend UI
    const now = new Date();
    const istDate = new Date(now.getTime() + (330 * 60 * 1000));
    const y = istDate.getUTCFullYear();
    const m = String(istDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(istDate.getUTCDate()).padStart(2, '0');
    const todayIST = `${y}-${m}-${d}`;
    const dateVal = date || todayIST;
    const startDate = from || dateVal;
    const endDate = to || dateVal;
    const useRange = Boolean(from || to);
    const datePredicate = useRange ? 'BETWEEN ? AND ?' : '= ?';
    const negDatePredicate = useRange ? 'NOT BETWEEN ? AND ?' : '!= ?';
    const dateParams = useRange ? [startDate, endDate] : [dateVal];

    const params = [];
    const countParams = [];
    const whereParts = [
      `p.role = 'patient'`,
      `(a.appointment_date ${datePredicate} OR DATE(DATE_ADD(p.created_at, INTERVAL 330 MINUTE)) ${datePredicate})`
    ];

    // Parameter order is shared by the SELECT and COUNT queries.
    params.push(...dateParams); // SELECT CASE vitals_completed
    params.push(...dateParams); // LEFT JOIN appointment date check
    params.push(...dateParams); // WHERE appointment date check
    params.push(...dateParams); // WHERE patient-created fallback check
    countParams.push(...dateParams); // LEFT JOIN appointment date check
    countParams.push(...dateParams); // WHERE appointment date check
    countParams.push(...dateParams); // WHERE patient-created fallback check

    if (options.hasVitals !== undefined) {
      const vitalsCondition = useRange
        ? `(DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) BETWEEN ? AND ? AND ms.temperature IS NOT NULL AND ms.heart_rate IS NOT NULL AND ms.bp IS NOT NULL AND ms.oxygen_saturation IS NOT NULL AND ms.body_weight IS NOT NULL AND ms.height IS NOT NULL)`
        : `(DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) = ? AND ms.temperature IS NOT NULL AND ms.heart_rate IS NOT NULL AND ms.bp IS NOT NULL AND ms.oxygen_saturation IS NOT NULL AND ms.body_weight IS NOT NULL AND ms.height IS NOT NULL)`;
      const notVitalsCondition = useRange
        ? `(ms.id IS NULL OR DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) NOT BETWEEN ? AND ? OR ms.temperature IS NULL OR ms.heart_rate IS NULL OR ms.bp IS NULL OR ms.oxygen_saturation IS NULL OR ms.body_weight IS NULL OR ms.height IS NULL)`
        : `(ms.id IS NULL OR DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) != ? OR ms.temperature IS NULL OR ms.heart_rate IS NULL OR ms.bp IS NULL OR ms.oxygen_saturation IS NULL OR ms.body_weight IS NULL OR ms.height IS NULL)`;
      const condition = options.hasVitals
        ? `(${vitalsCondition} OR a.status IN ('pre-exam-completed', 'completed'))`
        : `(${notVitalsCondition} AND (a.status IS NULL OR a.status NOT IN ('pre-exam-completed', 'completed')))`; 
      whereParts.push(condition);
      params.push(...dateParams); // condition date check
      countParams.push(...dateParams); // condition date check
    }

    if (options.onlyCheckedIn) {
      // Synchronize high-fidelity workstation visibility: only show arrivals beyond 'scheduled' state
      whereParts.push(`a.status IS NOT NULL AND a.status NOT IN ('scheduled', 'cancelled')`);
    }

    const whereClause = `WHERE ${whereParts.join(' AND ')}`;

    const sql = `
      SELECT a.*,
        a.id AS appointment_id,
        p.id AS patient_id,
        p.name AS patient_name,
        p.age AS patient_age,
        p.sex AS patient_gender,
        d.name AS doctor_name,
        a.status AS appointment_status,
        CASE WHEN DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) ${datePredicate} AND ms.temperature IS NOT NULL AND ms.heart_rate IS NOT NULL AND ms.bp IS NOT NULL AND ms.oxygen_saturation IS NOT NULL AND ms.body_weight IS NOT NULL AND ms.height IS NOT NULL THEN 1 ELSE 0 END AS vitals_completed,
        (SELECT COUNT(*) FROM appointments a2 WHERE a2.patient_id = p.id AND a2.id < COALESCE(a.id, 99999999)) as previous_visits,
        ms.temperature AS last_temp,
        ms.heart_rate AS last_pulse,
        ms.bp AS last_bp,
        ms.oxygen_saturation AS last_spo2,
        ms.body_weight AS last_weight,
        ms.height AS last_height,
        ms.clinical_checklist AS last_checklist,
        ms.medical_history AS last_medical_history,
        ms.current_medications AS last_meds,
        ms.past_history AS last_past_history,
        ms.pattern_stage AS last_hair_stage,
        ms.scalp_analysis AS last_scalp_analysis,
        ms.clinical_diagnosis_notes AS last_clinical_notes,
        ms.hair_color AS last_hair_color,
        ms.hair_condition AS last_hair_condition,
        ms.blood_group AS last_blood_group,
        ms.prescribed_medicine AS last_prescribed_medicine,
        ms.dosage AS last_dosage,
        ms.dosage_duration AS last_dosage_duration,
        ms.timing_pattern AS last_timing_pattern,
        ms.lab AS last_lab,
        ms.follow_up_date AS last_follow_up_date,
        ms.created_at AS ms_created_at
      FROM users p
      LEFT JOIN appointments a ON p.id = a.patient_id AND a.appointment_date ${datePredicate}
      LEFT JOIN users d ON a.doctor_id = d.id
      LEFT JOIN medical_status ms ON ms.id = (
        SELECT ms_inner.id 
        FROM medical_status ms_inner
        WHERE (ms_inner.appointment_id = a.id) 
           OR (ms_inner.appointment_id IS NULL AND ms_inner.patient_id = p.id AND DATE(DATE_ADD(ms_inner.created_at, INTERVAL 330 MINUTE)) = a.appointment_date)
        ORDER BY (ms_inner.appointment_id = a.id) DESC, ms_inner.id DESC
        LIMIT 1
      )
      ${whereClause}
      ORDER BY COALESCE(a.appointment_date, DATE(DATE_ADD(p.created_at, INTERVAL 330 MINUTE))) ASC, COALESCE(a.appointment_timings, '00:00') ASC
      LIMIT ? OFFSET ?
    `;
    params.push(Number(limit), Number(offset));
    const [rows] = await pool.query(sql, params);
    
    // Pulse authorized total count for high-fidelity archival metadata
    const countSql = `
      SELECT COUNT(*) as total 
      FROM users p
      LEFT JOIN appointments a ON p.id = a.patient_id AND a.appointment_date ${datePredicate}
      LEFT JOIN medical_status ms ON ms.id = (
        SELECT MAX(id) FROM medical_status 
        WHERE patient_id = p.id
      )
      ${whereClause}
    `;
    const [countRows] = await pool.query(countSql, countParams);
    const total = countRows[0].total;

    return { 
      appointments: rows,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  findById: async (id) => {
    const sql = `
      SELECT a.*,
        p.name AS patient_name,
        p.age AS patient_age,
        p.sex AS patient_gender,
        d.name AS doctor_name,
        (SELECT COUNT(*) FROM appointments a2 WHERE a2.patient_id = a.patient_id AND a2.id < a.id) as previous_visits
      FROM appointments a
      LEFT JOIN users p ON a.patient_id = p.id
      LEFT JOIN users d ON a.doctor_id = d.id
      WHERE a.id = ?
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  updateEmergencyStatus: async (id, isEmergency) => {
    // Synchronize high-fidelity emergency pulse with authorized archival registry
    const [result] = await pool.query(
      'UPDATE appointments SET is_emergency = ? WHERE id = ?',
      [isEmergency ? 1 : 0, id]
    );
    return result;
  },

  updateStatus: async (id, status) => {
    // Synchronize high-fidelity interaction pulse for clinical status archival
    let sql = 'UPDATE appointments SET status = ?';
    const params = [status];
    
    // Set checked_in_at only when transition occurs for accurate wait-time archival
    if (status === 'checked_in') {
      sql += ', checked_in_at = CURRENT_TIMESTAMP';
    }
    
    sql += ' WHERE id = ?';
    params.push(id);
    
    const [result] = await pool.query(sql, params);
    return result;
  },

  findByPatientId: async (patientId) => {
    const sql = `
      SELECT a.*,
        d.name AS doctor_name,
        ms.temperature,
        ms.heart_rate,
        ms.bp AS registered_bp,
        ms.oxygen_saturation,
        ms.body_weight,
        ms.height,
        ms.clinical_diagnosis_notes,
        ms.clinical_checklist,
        ms.medical_history,
        ms.pattern_stage,
        ms.scalp_analysis,
        ms.hair_color,
        ms.hair_condition,
        ms.hair_type,
        ms.blood_group,
        ms.prescribed_medicine,
        ms.dosage,
        ms.dosage_duration,
        ms.timing_pattern,
        ms.lab,
        ms.follow_up_date
      FROM appointments a
      LEFT JOIN users d ON a.doctor_id = d.id
      LEFT JOIN medical_status ms ON ms.id = (
        SELECT ms_inner.id 
        FROM medical_status ms_inner
        WHERE (ms_inner.appointment_id = a.id) 
           OR (ms_inner.appointment_id IS NULL AND ms_inner.patient_id = a.patient_id AND DATE(DATE_ADD(ms_inner.created_at, INTERVAL 330 MINUTE)) = a.appointment_date)
        ORDER BY (ms_inner.appointment_id = a.id) DESC, ms_inner.id DESC
        LIMIT 1
      )
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_timings DESC
    `;
    const [rows] = await pool.query(sql, [patientId]);
    return rows;
  },

  findByDoctorId: async (doctorId, date = null) => {
    const targetDate = date || null;

    let sql = `
      SELECT 
        a.id, a.patient_id, a.doctor_id, a.appointment_date, a.appointment_timings, a.status, a.reason,
        u_p.name AS patient_name, u_p.age AS patient_age, u_p.sex AS patient_gender,
        u_d.name AS doctor_name,
        (SELECT COUNT(*) FROM appointments a2 WHERE a2.patient_id = a.patient_id AND a2.status = 'completed') AS previous_visits,
        ms.id AS ms_id,
        ms.temperature AS last_temp,
        ms.heart_rate AS last_pulse,
        ms.bp AS last_bp,
        ms.oxygen_saturation AS last_spo2,
        ms.body_weight AS last_weight,
        ms.height AS last_height,
        ms.clinical_checklist AS last_checklist,
        ms.medical_history AS last_medical_history,
        ms.current_medications AS last_meds,
        ms.past_history AS last_past_history,
        ms.pattern_stage AS last_hair_stage,
        ms.hair_color AS last_hair_color,
        ms.hair_condition AS last_hair_condition,
        ms.scalp_analysis AS last_scalp_analysis,
        ms.clinical_diagnosis_notes AS last_clinical_notes,
        ms.blood_group AS last_blood_group,
        ms.created_at AS ms_created_at
      FROM appointments a
      JOIN users u_p ON a.patient_id = u_p.id
      JOIN users u_d ON a.doctor_id = u_d.id
      LEFT JOIN medical_status ms ON ms.id = (
        SELECT ms_inner.id 
        FROM medical_status ms_inner
        WHERE (ms_inner.appointment_id = a.id) 
           OR (ms_inner.appointment_id IS NULL AND ms_inner.patient_id = a.patient_id AND DATE(DATE_ADD(ms_inner.created_at, INTERVAL 330 MINUTE)) = a.appointment_date)
        ORDER BY (ms_inner.appointment_id = a.id) DESC, ms_inner.id DESC
        LIMIT 1
      )
      WHERE a.doctor_id = ? 
      AND a.status NOT IN ('scheduled', 'cancelled')
    `;

    const params = [doctorId];

    if (targetDate) {
      sql += ` AND (a.appointment_date = ? OR DATE(DATE_ADD(a.created_at, INTERVAL 330 MINUTE)) = ?)`;
      params.push(targetDate, targetDate);
    }

    sql += ` ORDER BY a.appointment_date DESC, a.appointment_timings ASC`;

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  getStaffCounts: async () => {
    // Pulse authorized personnel tracking across high-fidelity workstation roles
    const [rows] = await pool.query(`
      SELECT role, COUNT(*) as count 
      FROM users 
      WHERE role IN ('doctor', 'pre-examiner', 'reception') 
      AND is_deleted = 0
      GROUP BY role
    `);
    
    const stats = {
      doctor: 0,
      pre_examiner: 0,
      reception: 0,
      total: 0
    };
    
    rows.forEach(r => {
      const role = r.role === 'pre-examiner' ? 'pre_examiner' : r.role;
      stats[role] = r.count;
      stats.total += r.count;
    });
    
    return stats;
  }
};

module.exports = ReceptionModel;
