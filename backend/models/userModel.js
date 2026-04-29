/**
 * User Model (Global)
 * Handles all database operations for the `users` table.
 * Shared across all portals (doctor, patient, pre-examiner, reception).
 */

const { pool } = require('../config/db');

const UserModel = {
  /**
   * Create the users table if it does not exist.
   * Called during server initialization.
   */
  createTable: async () => {
    const sql = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(150) DEFAULT NULL,
        age INT DEFAULT NULL,
        sex ENUM('male', 'female', 'other') NOT NULL,
        password VARCHAR(255) NOT NULL,
        security_pin VARCHAR(255) DEFAULT '0000',
        role ENUM('doctor', 'patient', 'pre-examiner', 'reception') NOT NULL,
        dob DATE DEFAULT NULL,
        state VARCHAR(100) DEFAULT NULL,
        city VARCHAR(100) DEFAULT NULL,
        address TEXT DEFAULT NULL,
        emergency_contact_person VARCHAR(100) DEFAULT NULL,
        emergency_contact_number VARCHAR(20) DEFAULT NULL,
        status ENUM('Available', 'On Break', 'Busy', 'In Session') DEFAULT 'Available',
        profile_pic TEXT DEFAULT NULL,
        last_login TIMESTAMP DEFAULT NULL,
        is_deleted BOOLEAN DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    await pool.query(sql);

    // Migration to ensure profile_pic and designation field exists
    try {
      await pool.query("ALTER TABLE users ADD COLUMN profile_pic TEXT DEFAULT NULL");
    } catch (e) { /* ignore if already exists */ }

    try {
      await pool.query("ALTER TABLE users ADD COLUMN status ENUM('Available', 'On Break', 'Busy', 'In Session') DEFAULT 'Available'");
    } catch (e) { /* ignore if already exists */ }

    try {
      await pool.query("ALTER TABLE users ADD COLUMN designation VARCHAR(150) DEFAULT NULL");
    } catch (e) { /* ignore if already exists */ }
  },

  /**
   * Find a user by email address.
   * @param {string} email
   * @returns {Object|null} User record or null
   */
  findByPhone: async (phone) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
    return rows.length > 0 ? rows[0] : null;
  },
  findByEmail: async (email) => {
    if (!email) return null;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * Find a user by their ID.
   * @param {number} id
   * @returns {Object|null} User record or null
   */
  findById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * Create a new user record.
   * @param {Object} userData - { name, email, password, role, sex, age }
   * @returns {Object} Insert result with insertId
   */
  create: async (userData) => {
    const { 
      name, phone, email, password, role, sex, age, security_pin,
      dob, state, city, address, emergency_contact_person, emergency_contact_number
    } = userData;
    const [result] = await pool.query(
      `INSERT INTO users (
        name, phone, email, password, role, sex, age, security_pin,
        dob, state, city, address, emergency_contact_person, emergency_contact_number
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, phone, email || null, password, role, sex, age || null, security_pin || null,
        dob || null, state || null, city || null, address || null, 
        emergency_contact_person || null, emergency_contact_number || null
      ]
    );
    return result;
  },

  /**
   * Get all users, optionally filtered by role.
   * @param {string|null} role - Filter by role (optional)
   * @returns {Array} Array of user records
   */
  findAll: async (role = null) => {
    let sql = 'SELECT id, name, email, age, sex, role, created_at, updated_at FROM users';
    const params = [];

    if (role) {
      sql += ' WHERE role = ?';
      params.push(role);
    }

    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  /**
   * Update user by ID.
   * @param {number} id - User ID
   * @param {Object} updates - Fields to update
   * @returns {Object} Update result
   */
  updateById: async (id, updates) => {
    const fields = [];
    const values = [];

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });

    values.push(id);
    const [result] = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result;
  },

  /**
   * Search users by name, phone, or PID (fuzzy matching)
   */
  search: async (query, role = null) => {
    // High-fidelity archival pulse to identify PID pattern
    const pidPattern = query.toUpperCase().match(/PID-(\d+)/);
    const idValue = pidPattern ? pidPattern[1] : (isNaN(query) ? -1 : query);

    let sql = `
      SELECT u.id, u.name, u.phone, u.email, u.age, u.sex, u.role, ms.blood_group 
      FROM users u
      LEFT JOIN medical_status ms ON ms.id = (
        SELECT MAX(id) FROM medical_status WHERE patient_id = u.id
      )
      WHERE (u.name LIKE ? OR u.phone LIKE ? OR u.id = ?)
    `;
    const params = [`%${query}%`, `%${query}%`, idValue];
    
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }
    
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  /**
   * Delete user by ID (hard delete).
   * @param {number} id - User ID
   * @returns {Object} Delete result
   */
  deleteById: async (id) => {
    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return result;
  },

  /**
   * Update the last login timestamp for a user.
   * @param {number} id - User ID
   */
  updateLastLogin: async (id) => {
    await pool.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [id]);
  },
};

module.exports = UserModel;
