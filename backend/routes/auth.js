/**
 * routes/auth.js — Authentication Route Definitions
 *
 * Maps HTTP methods + URL paths to controller functions.
 * Mounted at /api/auth in server.js.
 *
 * Public routes (no token required):
 *   POST /api/auth/register        → create new account
 *   POST /api/auth/login           → get JWT token
 *   POST /api/auth/forgot-password → send reset email
 *   POST /api/auth/reset-password/:token → set new password
 *
 * Protected route (token required):
 *   GET  /api/auth/me              → return current user data
 */
const router = require('express').Router();

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);

/* protect middleware validates the JWT before calling getMe */
router.get('/me', protect, getMe);

router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
