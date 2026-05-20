/**
 * server.js — StudentBridge v2.0 Main Entry Point
 *
 * This file is the heart of the backend. It:
 *   1. Creates the Express HTTP server
 *   2. Sets up Socket.io for real-time chat
 *   3. Registers all REST API route groups
 *   4. Starts the server after confirming DB connectivity
 *
 * Architecture: Express + Socket.io share a single underlying
 * Node http.Server so both REST and WebSocket traffic come in
 * on the same port (5000).
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const { testConnection } = require('./config/db');

/* ─── Route Modules ──────────────────────────────────────────
   Each file groups all endpoints for one concern (auth, student,
   learning, etc.). They are mounted at specific path prefixes below. */
const authRoutes     = require('./routes/auth');
const studentRoutes  = require('./routes/student');
const learningRoutes = require('./routes/learning');
const companyRoutes  = require('./routes/company');
const adminRoutes    = require('./routes/admin');
const jobRoutes      = require('./routes/jobs');
const aiRoutes       = require('./routes/ai');
const chatRoutes     = require('./routes/chatRoutes');
const contactRoutes  = require('./routes/contact');

/* ─── App + HTTP Server ──────────────────────────────────────
   We wrap Express inside Node's built-in http.createServer so that
   Socket.io can attach to the same port as the REST API. */
const app    = express();
const server = http.createServer(app);

/* ─── Socket.io Setup ────────────────────────────────────────
   Socket.io provides bidirectional, event-based communication.
   Used here for the real-time AI chat feature.
   The CORS setting must allow the React dev server origin. */
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    credentials: true,
  }
});

/**
 * userSockets — maps userId → socket.id
 * Allows the server to push messages to a specific connected client
 * by looking up their active socket connection ID.
 */
const userSockets = new Map();

/**
 * Socket.io connection handler.
 *
 * Lifecycle events handled:
 *   'join'       — client sends their userId so the server can map it
 *   'disconnect' — client closed the tab / lost connection; clean up map
 *
 * @param {Socket} socket - The Socket.io socket for this connection
 */
io.on('connection', (socket) => {
  console.log('🔌 user connected:', socket.id);

  socket.on('join', (userId) => {
    userSockets.set(userId, socket.id);
    console.log(`👤 user ${userId} joined socket room`);
  });

  socket.on('disconnect', () => {
    for (const [userId, sockId] of userSockets.entries()) {
      if (sockId === socket.id) {
        userSockets.delete(userId);
        break;
      }
    }
    console.log('❌ user disconnected:', socket.id);
  });
});

/* Make io available inside controllers via req.app.get('io') */
app.set('io', io);

/* ─── Express Middleware ─────────────────────────────────────
   CORS: tells browsers it is safe to call this API from localhost:3000.
   JSON: parses incoming request bodies as JSON.
   Limit 10mb allows base64-encoded image uploads (avatar / logo). */
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* ─── Health Check ───────────────────────────────────────────
   Simple GET endpoint used to verify the server is running.
   Returns version and timestamp — useful for deployment monitoring. */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

/* ─── Route Registration ─────────────────────────────────────
   Each route group is mounted at a URL prefix.
   All frontend API calls use these prefixes (see frontend/src/services/index.js). */
app.use('/api/auth',     authRoutes);     // Login, register, JWT, password reset
app.use('/api/student',  studentRoutes);  // Student profile, jobs, applications, etc.
app.use('/api/learning', learningRoutes); // Courses, lessons, enrollments, certificates
app.use('/api/company',  companyRoutes);  // Company profile, jobs, applicants, analytics
app.use('/api/admin',    adminRoutes);    // Admin CRUD for all platform data
app.use('/api/jobs',     jobRoutes);      // Public job listings
app.use('/api/ai',       aiRoutes);       // GROQ AI: chat history, CV analysis, career advice
app.use('/api',          chatRoutes);     // POST /api/chat — real-time AI chat endpoint
app.use('/api/contact',  contactRoutes);  // Contact form submission → email via SendGrid

/* ─── 404 Handler ────────────────────────────────────────────
   Catches any request that did not match a registered route.
   Returns JSON instead of the default Express HTML error page. */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

/* ─── Global Error Handler ───────────────────────────────────
   Catches any unhandled errors thrown inside route handlers.
   Express identifies this as an error handler because it has 4 params. */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

/* ─── Start Server ───────────────────────────────────────────
   We test DB connectivity first. If it fails we exit immediately
   instead of serving requests that will all fail with DB errors.
   IIFE (Immediately Invoked Function Expression) allows top-level await. */
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await testConnection();
    server.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📋 Health: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  }
})();
