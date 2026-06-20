const mysql = require('mysql2/promise');

async function setupPhase3() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'film_db'
    });

    // Create watchlist table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS watchlist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        movie_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        poster_path VARCHAR(255),
        type ENUM('watchlater', 'history') DEFAULT 'watchlater',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY user_movie_type (user_id, movie_id, type),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log("Phase 3 DB tables created successfully.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

setupPhase3();
