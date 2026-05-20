/**
 * routes/ai.js — AI Feature Route Definitions
 *
 * All routes here require authentication + student role.
 * router.use(protect, authorize('student')) applies to every route below.
 *
 * Mounted at /api/ai in server.js.
 *
 * Routes:
 *   GET    /api/ai/chat           → fetch chat history from DB
 *   POST   /api/ai/chat           → send a message to GROQ, save & return reply
 *   DELETE /api/ai/chat/clear     → wipe all chat history for this student
 *   POST   /api/ai/cv/analyze     → run CV analysis (scoring, gaps, suggestions)
 *   GET    /api/ai/cv/history     → previous CV analysis results
 *   GET    /api/ai/career-advice  → goal-specific career recommendations
 *   GET    /api/ai/job-match/:id  → skill match % for a specific job
 */
const router = require('express').Router();
const ctrl   = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

/* Apply authentication to every route in this file */
router.use(protect, authorize('student'));

router.get('/chat',             ctrl.getChatHistory);
router.post('/chat',            ctrl.sendMessage);
router.delete('/chat/clear',    ctrl.clearChat);
router.post('/cv/analyze',      ctrl.analyzeCV);
router.get('/cv/history',       ctrl.getCVHistory);
router.get('/career-advice',    ctrl.getCareerAdvice);
router.get('/job-match/:jobId', ctrl.getJobMatch);

module.exports = router;
