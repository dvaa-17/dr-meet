const { pool } = require('./config/db');
async function test() {
  const [rows] = await pool.query(`
    SELECT a.id, a.patient_id, a.appointment_date, a.status, p.name 
    FROM appointments a 
    JOIN users p ON a.patient_id = p.id 
    WHERE a.appointment_date = CURDATE() OR DATE(CONVERT_TZ(a.created_at, '+00:00', '+05:30')) = CURDATE()
  `);
  console.log('ALL APPOINTMENTS TODAY:', rows);
  process.exit(0);
}
test();
