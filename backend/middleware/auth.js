/**
 * middleware/auth.js — JWT Authentication & Role-Based Authorization
 *
 * Express middleware functions that protect routes from unauthorized access.
 *
 * How it works:
 *   1. The frontend stores a JWT token in localStorage after login.
 *   2. Every API request attaches it in the Authorization header:
 *      Authorization: Bearer <token>
 *   3. protect() validates the token and loads the user from the DB.
 *   4. authorize(...roles) then checks the user has the right role.
 *
 * Usage in route files:
 *   router.use(protect, authorize('student'));         // all routes below require student
 *   router.get('/profile', protect, getProfile);       // single route protection
 *
 * Exports:
 *   protect   — verifies JWT, attaches req.user
 *   authorize — checks req.user.role against allowed roles
 */
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * protect — JWT verification middleware.
 *
 * Steps:
 *   1. Read the Authorization header and extract the Bearer token.
 *   2. Verify the token signature using JWT_SECRET from .env.
 *   3. Query the DB to ensure the user still exists and is not suspended.
 *   4. Attach the user object to req.user so route handlers can use it.
 *
 * @param {Request}  req  - Express request object
 * @param {Response} res  - Express response object
 * @param {Function} next - Calls the next middleware/route handler
 *
 * Error responses:
 *   401 — No token / invalid / expired
 *   403 — Account suspended
 */
async function protect(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized — please log in' });
  }

  /* Extract token part after "Bearer " */
  const token = header.split(' ')[1];

  try {
    /* jwt.verify throws if the signature is wrong or the token has expired */
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /* Re-fetch user from DB to pick up any account changes (e.g., suspension)
       that happened after the token was issued. */
    const [[user]] = await pool.query(
      'SELECT id, email, role, is_suspended FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    if (user.is_suspended) return res.status(403).json({ success: false, message: 'Account is suspended' });

    /* Attach user to the request — available as req.user in all subsequent handlers */
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
  }
}

/**
 * authorize — Role-based access control (RBAC) middleware factory.
 *
 * Returns an Express middleware that checks whether req.user.role
 * is in the list of allowed roles. Must be used AFTER protect().
 *
 * @param  {...string} roles - Allowed roles (e.g., 'student', 'company', 'admin')
 * @returns {Function} Express middleware
 *
 * Example:
 *   router.use(protect, authorize('admin'));       // admin only
 *   router.use(protect, authorize('student', 'admin')); // both allowed
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied — ${req.user.role} cannot access this resource`
      });
    }
    next();
  };
}

module.exports = { protect, authorize };
