/**
 * controllers/authController.js — Authentication & Account Management
 *
 * Handles all user account operations:
 *   - Register (student or company)
 *   - Login (JWT token generation)
 *   - Get current user (token validation)
 *   - Forgot password (generate reset token + send email)
 *   - Reset password (validate token + update hash)
 *
 * Also exports awardPoints() — a helper used by other controllers
 * to credit points and auto-award earned badges to students.
 *
 * Security practices used:
 *   - Passwords are hashed with bcrypt (saltRounds: 10)
 *   - JWTs are signed with JWT_SECRET and expire after JWT_EXPIRES_IN
 *   - Reset tokens use crypto.randomBytes — cryptographically random
 *   - Token expiry enforced at the DB level (reset_token_expire column)
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { pool } = require('../config/db');
const sendEmail = require('../utils/sendEmail');

/* ─────────────────────────────────────────────────────────────
   JWT HELPER
───────────────────────────────────────────────────────────── */

/**
 * signToken — creates a signed JWT for a user.
 *
 * The payload embeds the user's id and role so both can be read
 * from the token without a DB query (e.g., in authorize() middleware).
 *
 * @param  {number} id   - users.id from the database
 * @param  {string} role - 'student' | 'company' | 'admin'
 * @returns {string} Signed JWT string
 */
function signToken(id, role) {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/* ─────────────────────────────────────────────────────────────
   POINTS & BADGES SYSTEM
───────────────────────────────────────────────────────────── */

/**
 * awardPoints — credits points to a student and auto-awards badges.
 *
 * Steps:
 *   1. Insert a new row into student_points (every award is logged).
 *   2. Sum ALL of the student's points to get their total.
 *   3. Find all badges whose trigger_at threshold is ≤ the total.
 *   4. INSERT IGNORE into student_badges — safe to call multiple times
 *      because duplicates are silently skipped by MySQL.
 *
 * @param {number} studentId - users.id of the student
 * @param {number} points    - Points to award (positive integer)
 * @param {string} reason    - Human-readable label shown in the UI
 * @returns {Promise<void>}
 *
 * Used by: register, learningController (enroll, complete lesson)
 */
async function awardPoints(studentId, points, reason) {
  await pool.query(
    'INSERT INTO student_points (student_id, points, reason) VALUES (?, ?, ?)',
    [studentId, points, reason]
  );

  /* Calculate running total to determine badge eligibility */
  const [[{ total }]] = await pool.query(
    'SELECT COALESCE(SUM(points), 0) AS total FROM student_points WHERE student_id = ?',
    [studentId]
  );

  /* Get all badges the student qualifies for based on total points */
  const [badges] = await pool.query(
    'SELECT * FROM badges WHERE trigger_at <= ? ORDER BY trigger_at DESC',
    [total]
  );

  /* Award each qualified badge — INSERT IGNORE prevents duplicates */
  for (const badge of badges) {
    await pool.query(
      'INSERT IGNORE INTO student_badges (student_id, badge_id) VALUES (?, ?)',
      [studentId, badge.id]
    );
  }
}

/* ─────────────────────────────────────────────────────────────
   REGISTER
   POST /api/auth/register
───────────────────────────────────────────────────────────── */

/**
 * register — creates a new user account (student or company).
 *
 * @param {Request}  req - body: { email, password, role }
 * @param {Response} res - 201 + { token, user } on success
 *
 * Steps:
 *   1. Validate required fields and role value.
 *   2. Check the email is not already registered.
 *   3. Hash the password with bcrypt (10 salt rounds).
 *   4. Insert into users table.
 *   5. Create the role-specific profile row (student_profiles or company_profiles).
 *   6. Send a welcome notification to new students.
 *   7. Sign and return a JWT.
 */
async function register(req, res) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const validRoles = ['student', 'company'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be student or company'
      });
    }

    /* Prevent duplicate accounts */
    const [[existing]] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    /* bcrypt.hash(password, saltRounds) — higher saltRounds = slower but more secure */
    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
      [email, password_hash, role]
    );

    const userId = result.insertId;

    /* Create the profile row for the new user's role */
    if (role === 'student') {
      await pool.query(
        'INSERT INTO student_profiles (user_id) VALUES (?)',
        [userId]
      );

      /* Welcome notification — appears in the student's notifications panel */
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          '👋 Welcome to StudentBridge!',
          'Your account is ready. Start using the platform.',
          'success'
        ]
      );
    } else {
      await pool.query(
        'INSERT INTO company_profiles (user_id) VALUES (?)',
        [userId]
      );
    }

    const token = signToken(userId, role);

    res.status(201).json({
      success: true,
      token,
      user: { id: userId, email, role }
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
}

/* ─────────────────────────────────────────────────────────────
   LOGIN
   POST /api/auth/login
───────────────────────────────────────────────────────────── */

/**
 * login — authenticates a user and returns a JWT.
 *
 * @param {Request}  req - body: { email, password }
 * @param {Response} res - 200 + { token, user } on success
 *
 * Security note: Returns the same 401 message for "wrong email"
 * and "wrong password" to prevent user enumeration attacks.
 */
async function login(req, res) {
  try {
    console.log("LOGIN HIT");
    console.log("BODY:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password required'
      });
    }

    /* Fetch user — includes password_hash for comparison */
    const [rows] = await pool.query(
      'SELECT id, email, password_hash, role, is_suspended FROM users WHERE email = ?',
      [email]
    );

    const user = rows[0];

    console.log("USER FOUND:", user);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (user.is_suspended) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended'
      });
    }

    console.log("INPUT PASSWORD:", password);
    console.log("HASH FROM DB:", user.password_hash);

    /* bcrypt.compare(plaintext, hash) — returns true if they match */
    const isMatch = await bcrypt.compare(password, user.password_hash);

    console.log("PASSWORD MATCH RESULT:", isMatch);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = signToken(user.id, user.role);

    return res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, role: user.role }
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
}

/* ─────────────────────────────────────────────────────────────
   FORGOT PASSWORD
   POST /api/auth/forgot-password
───────────────────────────────────────────────────────────── */

/**
 * forgotPassword — initiates password reset by email.
 *
 * @param {Request}  req - body: { email }
 * @param {Response} res - Always returns success (prevents enumeration)
 *
 * Steps:
 *   1. Look up the user by email.
 *   2. Generate a cryptographically random hex token (32 bytes = 64 hex chars).
 *   3. Store the token + 15-minute expiry in the users table.
 *   4. Email the frontend reset link to the user.
 *
 * Privacy note: If the email doesn't exist, we still return success
 * so attackers can't determine which emails are registered.
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email required" });
    }

    const [[user]] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    /* Return success even if user not found — prevents email enumeration */
    if (!user) {
      return res.json({ success: true, message: "If email exists, reset link sent" });
    }

    /* crypto.randomBytes(32) generates 32 bytes of random data → 64-char hex string */
    const resetToken = crypto.randomBytes(32).toString('hex');

    /* Store token and expiry (15 minutes from now) in the database */
    await pool.query(
      'UPDATE users SET reset_token = ?, reset_token_expire = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?',
      [resetToken, user.id]
    );

    /* Build the reset URL — points to the React frontend, not the backend */
    const frontendURL = process.env.CLIENT_URL || 'http://localhost:3000';
    const resetUrl = `${frontendURL}/reset-password/${resetToken}`;

    await sendEmail(
      email,
      "Reset your password",
      `<h2>Password Reset</h2><p>Click below to reset:</p><a href="${resetUrl}">${resetUrl}</a><p>Expires in 15 minutes</p>`
    );

    res.json({ success: true, message: "Reset email sent" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/* ─────────────────────────────────────────────────────────────
   RESET PASSWORD
   POST /api/auth/reset-password/:token
───────────────────────────────────────────────────────────── */

/**
 * resetPassword — updates the password using a valid reset token.
 *
 * @param {Request}  req - params: { token }, body: { password }
 * @param {Response} res - 200 success or 400 if token invalid/expired
 *
 * Steps:
 *   1. Look up the user by reset_token, ensuring it hasn't expired.
 *   2. Hash the new password with bcrypt.
 *   3. Update the password hash and clear the reset token fields.
 */
async function resetPassword(req, res) {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ success: false, message: "Password required" });
    }

    /* Find user with matching unexpired token */
    const [[user]] = await pool.query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expire > NOW()',
      [token]
    );

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired token" });
    }

    const hashed = await bcrypt.hash(password, 10);

    /* Update password and clear the token so it cannot be reused */
    await pool.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expire = NULL WHERE id = ?',
      [hashed, user.id]
    );

    res.json({ success: true, message: "Password reset successful" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

/* ─────────────────────────────────────────────────────────────
   GET ME
   GET /api/auth/me
───────────────────────────────────────────────────────────── */

/**
 * getMe — returns the currently authenticated user.
 *
 * @param {Request}  req - req.user is populated by protect() middleware
 * @param {Response} res - { success, user }
 *
 * Used by AuthContext.js on app load to restore the user session
 * if a valid JWT is already stored in localStorage.
 */
async function getMe(req, res) {
  res.json({ success: true, user: req.user });
}

module.exports = {
  register,
  login,
  getMe,
  awardPoints,
  forgotPassword,
  resetPassword
};
