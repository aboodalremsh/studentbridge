/**
 * config/db.js — MySQL Connection Pool
 *
 * Creates a reusable connection pool using mysql2/promise.
 * A pool keeps several connections open so the server doesn't
 * have to open a new TCP connection to MySQL on every request.
 *
 * Exports:
 *   pool           — use pool.query(sql, params) in any controller
 *   testConnection — call on startup to verify DB is reachable
 */
const mysql = require('mysql2/promise');

/**
 * pool — shared MySQL connection pool.
 *
 * Config values are read from .env so the same code works in
 * development (local MySQL) and production (remote DB).
 *
 * connectionLimit: 10 means up to 10 simultaneous queries can run.
 * Any extra queries are queued (queueLimit: 0 = unlimited queue).
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'studentbridge2',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
});

/**
 * testConnection — verifies the pool can reach MySQL.
 *
 * Gets a connection from the pool, logs success, then releases it back.
 * Called once at startup (see server.js). Exits the process on failure
 * so broken deployments are caught immediately.
 *
 * @returns {Promise<void>}
 */
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
    process.exit(1);
  }
}

module.exports = { pool, testConnection };
