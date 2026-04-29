require('dotenv').config();
const { pool } = require('./config/db');
const ReceptionModel = require('./models/reception/receptionModel');

async function test() {
    const { appointments, pagination } = await ReceptionModel.findAll({ 
      from: '2020-01-01',
      to: '2026-12-31',
      page: 1, 
      limit: 50
    });
    
    console.log("Total returned:", appointments.length);
    const withAppt = appointments.filter(a => a.appointment_date !== null);
    console.log("With appointment:", withAppt.length);
    if(withAppt.length > 0) {
        console.log(withAppt[0]);
    }
    process.exit();
}
test();
