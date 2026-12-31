// Creates the two sign-in accounts, or resets their passwords, from server/.env.
import bcrypt from 'bcryptjs';
import pool from './db.js';

const accounts = [
  ['admin', process.env.ADMIN_PASSWORD, 'admin'],
  ['regular', process.env.REGULAR_PASSWORD, 'regular'],
];

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'regular',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  for (const [username, password, role] of accounts) {
    if (!password) {
      console.log(`Skipped "${username}": no password set in .env`);
      continue;
    }
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO app_users (username, password_hash, role) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [username, hash, role],
    );
    console.log(`Account ready: ${username}`);
  }
} finally {
  await pool.end();
}
