const { pool } = require('./config/db');
const ReceptionModel = require('./models/reception/receptionModel');
async function test() {
  const date = '2026-04-14';
  const res = await ReceptionModel.findAll({ date, hasVitals: false });
  console.log('QUEUE LENGTH:', res.appointments.length);
  console.log('PATIENTS:', res.appointments.map(a => ({ id: a.id, name: a.patient_name, status: a.status })));
  process.exit(0);
}
test();
