const mysql = require('mysql2/promise');

async function checkSchema() {
    const pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'dr_meet'
    });

    try {
        const [msFields] = await pool.query('DESCRIBE medical_status');
        console.log('medical_status Fields:', msFields.map(f => f.Field));

        const [appFields] = await pool.query('DESCRIBE appointments');
        console.log('appointments Fields:', appFields.map(f => f.Field));

    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

checkSchema();
