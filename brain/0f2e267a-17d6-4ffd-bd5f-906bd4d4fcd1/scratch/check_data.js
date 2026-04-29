const mysql = require('mysql2/promise');

async function checkData() {
    const pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'dr_meet'
    });

    try {
        const [rows] = await pool.query('SELECT doctor_id, COUNT(*) as count FROM appointments GROUP BY doctor_id');
        console.log('Doctor ID Counts:', rows);

        const [dates] = await pool.query('SELECT MIN(appointment_date) as min_date, MAX(appointment_date) as max_date FROM appointments');
        console.log('Date Range:', dates[0]);
        
        const [today] = await pool.query('SELECT COUNT(*) as count FROM appointments WHERE appointment_date = CURRENT_DATE');
        console.log('Today Count:', today[0].count);

    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

checkData();
