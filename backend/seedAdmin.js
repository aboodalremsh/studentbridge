/**
 * seedAdmin.js — Admin Account Seeder
 *
 * One-time script to create the initial admin account(s) in the database.
 * Run manually with: node backend/seedAdmin.js
 *
 * Uses INSERT IGNORE pattern — safe to run multiple times without creating duplicates.
 * Passwords are hashed with bcrypt before storage.
 *
 * Add admin accounts to the admins array before running.
 * After running, the admin can log in at /login with the credentials below.
 */
const bcrypt = require('bcryptjs');
const { pool } = require('./config/db');

/**
 * seedAdmins — main function.
 * Iterates over the admins array, skips existing emails, and inserts new ones.
 */
async function seedAdmins() {
  try {
    /* Define admin accounts to create */
    const admins = [
      { email: 'admin1@gmail.com', password: 'admin123' },
    ];

    for (const admin of admins) {
      /* Check if this email already exists — avoid duplicates */
      const [existing] = await pool.query(
        'SELECT id FROM users WHERE email = ?',
        [admin.email]
      );

      if (existing.length > 0) {
        console.log(`⚠️ Exists: ${admin.email}`);
        continue;
      }

      /* Hash the password before storing — never store plaintext */
      const hashed = await bcrypt.hash(admin.password, 10);

      await pool.query(
        'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
        [admin.email, hashed, 'admin']
      );

      console.log(`✅ Created: ${admin.email}`);
    }

    console.log('🎉 All admins processed');
    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedAdmins();
