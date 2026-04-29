const mysql = require('mysql2/promise');

async function checkDb() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'drmeet_db'
  });

  const [tables] = await connection.query('SHOW TABLES');
  console.log('Tables:', tables);

  for (const row of tables) {
    const tableName = row[Object.keys(row)[0]];
    const [cols] = await connection.query(`DESCRIBE ${tableName}`);
    console.log(`Columns for ${tableName}:`, cols);
  }

  await connection.end();
}

checkDb().catch(console.error);
