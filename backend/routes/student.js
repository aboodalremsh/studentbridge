/**
 * routes/student.js — Student Feature Route Definitions
 *
 * All routes require authentication + student role.
 * Mounted at /api/student in server.js.
 *
 * Route groups:
 *   Profile       GET/PUT /student/profile
 *   Jobs          GET /student/jobs, POST /student/jobs/:id/apply
 *   Applications  GET /student/applications
 *   Roadmap       GET/PUT /student/roadmap
 *   Assessments   GET/POST /student/assessments
 *   Points/Badges GET /student/points|badges
 *   Mentorship    GET/POST /student/mentorship
 *   Notifications GET/PUT /student/notifications
 */
const router = require('express').Router();
const ctrl   = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

/* All routes in this file require a valid student JWT */
router.use(protect, authorize('student'));

/* Profile */
router.get('/profile', ctrl.getProfile);
router.put('/profile', ctrl.updateProfile);

/* Jobs & Applications */
router.get('/jobs',             ctrl.browseJobs);
router.post('/jobs/:id/apply',  ctrl.applyToJob);
router.get('/applications',     ctrl.getMyApplications);

/* 7-step Career Roadmap */
router.get('/roadmap',         ctrl.getRoadmap);
router.put('/roadmap/:stepId', ctrl.updateRoadmapStep);

/* MCQ Skill Assessments */
router.get('/assessments',                   ctrl.getAssessments);
router.get('/assessments/:id/questions',     ctrl.getAssessmentQuestions);
router.post('/assessments/:id/submit',       ctrl.submitAssessment);

/* Gamification — points history and earned badges */
router.get('/points', ctrl.getPoints);
router.get('/badges', ctrl.getBadges);

/* CV Analysis (simple scoring — full analysis is in /api/ai/cv/analyze) */
router.post('/cv/analyze', ctrl.analyzeCV);

/* Career Advice (basic version — full goal-aware version is in /api/ai) */
router.get('/career-advice', ctrl.getCareerAdvice);

/* Mentorship Programs */
router.get('/mentorship',                    ctrl.getMentorshipPrograms);
router.post('/mentorship/:id/apply',         ctrl.applyToMentorship);
router.get('/mentorship/my-applications',    ctrl.getMyMentorshipApplications);

/* Notifications */
router.get('/notifications',          ctrl.getNotifications);
router.put('/notifications/read-all', ctrl.markAllRead);

module.exports = router;
