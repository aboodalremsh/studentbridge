/**
 * routes/chatRoutes.js — Real-Time Chat Route
 *
 * Mounts POST /api/chat which calls chatWithAI.
 * protect middleware is applied to ensure req.user.id is available
 * for fetching the student profile inside the controller.
 */
const express = require('express');
const router = express.Router();

const { chatWithAI } = require('../controllers/chatController');
const { protect } = require('../middleware/auth'); 

router.post('/chat', protect, chatWithAI);

module.exports = router;
