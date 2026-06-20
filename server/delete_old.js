const mysql = require('mysql2/promise');

async function deleteOld() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'film_db'
    });
    
    await connection.query("DELETE FROM scores WHERE category = 'Afiş Tahmini'");
    console.log("Old scores deleted.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}
deleteOld();
