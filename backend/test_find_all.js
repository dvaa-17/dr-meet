const mysql = require('mysql2/promise');

async function test() {
    const options = {
      from: '2020-01-01',
      to: '2026-04-28',
      page: 1, 
      limit: 50
    };

    const { today, date, from, to, page = 1, limit = 50 } = options; 
    const offset = (Math.max(1, page) - 1) * limit;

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

    if (options.onlyCheckedIn) {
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
        a.status AS appointment_status,
        CASE WHEN DATE(DATE_ADD(ms.created_at, INTERVAL 330 MINUTE)) ${datePredicate} AND ms.temperature IS NOT NULL THEN 1 ELSE 0 END AS vitals_completed
      FROM users p
      LEFT JOIN appointments a ON p.id = a.patient_id AND a.appointment_date ${datePredicate}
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

    console.log(sql);
    console.log(params);
}

test();
