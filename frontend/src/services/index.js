/**
 * services/index.js — Centralized API Service Layer
 *
 * All backend API calls are defined here as named exports grouped
 * by domain (authAPI, studentAPI, learningAPI, companyAPI, adminAPI).
 *
 * Benefits of this pattern:
 *   - Components never write raw Axios calls — they import from here.
 *   - If a backend URL changes, you update it in ONE place.
 *   - The entire API surface of the app is visible in a single file.
 *
 * Import pattern (always use this path):
 *   import { studentAPI } from '../../services';
 */
import api from "./api";

/* ═══════════════════════════════════════════════════════════
   AUTH API
   Base path: /api/auth
═══════════════════════════════════════════════════════════ */

/**
 * authAPI — authentication and account management endpoints.
 *
 * register(data)             POST  /auth/register
 * login(data)                POST  /auth/login
 * getMe()                    GET   /auth/me            (token verification)
 * forgotPassword(data)       POST  /auth/forgot-password
 * resetPassword(token, data) POST  /auth/reset-password/:token
 */
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
};

/* ═══════════════════════════════════════════════════════════
   STUDENT API
   Base path: /api/student  (some AI routes use /api/ai)
═══════════════════════════════════════════════════════════ */

/**
 * studentAPI — all student-facing feature endpoints.
 *
 * Profile:
 *   getProfile()             GET   /student/profile
 *   updateProfile(data)      PUT   /student/profile
 *
 * Jobs & Applications:
 *   getJobs(params)          GET   /student/jobs        (?search=&type=)
 *   applyToJob(id, data)     POST  /student/jobs/:id/apply
 *   getApplications()        GET   /student/applications
 *
 * Career Roadmap (7-step progress tracker):
 *   getRoadmap()             GET   /student/roadmap
 *   updateStep(id, data)     PUT   /student/roadmap/:id
 *
 * Skill Assessments (MCQ):
 *   getAssessments()                  GET   /student/assessments
 *   getQuestions(id)                  GET   /student/assessments/:id/questions
 *   submitAssessment(id, answers)     POST  /student/assessments/:id/submit
 *
 * Gamification (points & badges):
 *   getPoints()              GET   /student/points
 *   getBadges()              GET   /student/badges
 *
 * Mentorship:
 *   getMentorshipPrograms()            GET  /student/mentorship
 *   applyToMentorship(id, data)        POST /student/mentorship/:id/apply
 *   getMyMentorshipApplications()      GET  /student/mentorship/my-applications
 *
 * Notifications:
 *   getNotifications()       GET   /student/notifications
 *   markNotifRead()          PUT   /student/notifications/read-all
 *
 * AI features (note: different base paths):
 *   sendChat(message)        POST  /chat           (GROQ real-time chat)
 *   getChat()                GET   /ai/chat        (chat history)
 *   clearChat()              DELETE /ai/chat/clear
 *   analyzeCV(text)          POST  /ai/cv/analyze  (full GROQ CV analysis)
 *   getCVHistory()           GET   /ai/cv/history
 *   getCareerAdvice()        GET   /ai/career-advice
 */
export const studentAPI = {
  getProfile:    () => api.get("/student/profile"),
  updateProfile: (data) => api.put("/student/profile", data),

  getJobs:         (params) => api.get("/student/jobs", { params }),
  applyToJob:      (id, data) => api.post(`/student/jobs/${id}/apply`, data),
  getApplications: () => api.get("/student/applications"),

  getRoadmap:  () => api.get("/student/roadmap"),
  updateStep:  (id, data) => api.put(`/student/roadmap/${id}`, data),

  getAssessments:   () => api.get("/student/assessments"),
  getQuestions:     (id) => api.get(`/student/assessments/${id}/questions`),
  submitAssessment: (id, answers) =>
    api.post(`/student/assessments/${id}/submit`, { answers }),

  getPoints: () => api.get("/student/points"),
  getBadges: () => api.get("/student/badges"),

  getMentorshipPrograms:       () => api.get("/student/mentorship"),
  applyToMentorship:           (id, data) => api.post(`/student/mentorship/${id}/apply`, data),
  getMyMentorshipApplications: () => api.get("/student/mentorship/my-applications"),

  getNotifications: () => api.get("/student/notifications"),
  markNotifRead:    () => api.put("/student/notifications/read-all"),

  sendChat:     (message) => api.post("/chat", { message }),
  getChat:      () => api.get("/ai/chat"),
  clearChat:    () => api.delete("/ai/chat/clear"),

  analyzeCV:    (text) => api.post("/ai/cv/analyze", { cv_text: text }),
  getCVHistory: () => api.get("/ai/cv/history"),

  getCareerAdvice: () => api.get("/ai/career-advice"),

  // ── NEW: Public company profile — Browse Jobs "View Company" modal ──
  getCompanyPublicProfile: (id) => api.get(`/company/${id}/public`),
};

/* ═══════════════════════════════════════════════════════════
   LEARNING API
   Base path: /api/learning
═══════════════════════════════════════════════════════════ */

/**
 * learningAPI — course, lesson, enrollment, and certificate endpoints.
 *
 * getCourses(params)              GET  /learning/courses     (?category=&level=&search=)
 * getCourse(id)                   GET  /learning/courses/:id
 * enroll(id, data)                POST /learning/courses/:id/enroll  (+ payment fields)
 * getLessons(id)                  GET  /learning/courses/:id/lessons
 * completeLesson(cId, lId)        PUT  /learning/courses/:cId/lessons/:lId/complete
 * getMyCourses()                  GET  /learning/my-courses
 * getMyCerts()                    GET  /learning/my-certificates
 * getRecommendations()            GET  /learning/recommendations
 * verifyCert(uid)                 GET  /learning/certificates/:uid  (public)
 */
export const learningAPI = {
  getCourses: (params) => api.get("/learning/courses", { params }),
  getCourse:  (id) => api.get(`/learning/courses/${id}`),

  enroll: (id, data) => api.post(`/learning/courses/${id}/enroll`, data),

  getLessons:     (id) => api.get(`/learning/courses/${id}/lessons`),
  completeLesson: (cId, lId) => api.put(`/learning/courses/${cId}/lessons/${lId}/complete`),

  getMyCourses:       () => api.get("/learning/my-courses"),
  getMyCerts:         () => api.get("/learning/my-certificates"),
  getRecommendations: () => api.get("/learning/recommendations"),
  verifyCert:         (uid) => api.get(`/learning/certificates/${uid}`),
};

/* ═══════════════════════════════════════════════════════════
   COMPANY API
   Base path: /api/company
═══════════════════════════════════════════════════════════ */

/**
 * companyAPI — company-side profile, jobs, applicants, and mentorship.
 *
 * Profile:
 *   getProfile()              GET    /company/profile
 *   updateProfile(data)       PUT    /company/profile
 *
 * Jobs (CRUD):
 *   getJobs()                 GET    /company/jobs
 *   createJob(data)           POST   /company/jobs
 *   updateJob(id, data)       PUT    /company/jobs/:id
 *   deleteJob(id)             DELETE /company/jobs/:id
 *
 * Applicants:
 *   getApplicants(id, params) GET    /company/jobs/:id/applicants
 *   updateAppStatus(id, data) PUT    /company/applications/:id/status
 *
 * Analytics:
 *   getAnalytics()            GET    /company/analytics
 *
 * Mentorship Programs (CRUD):
 *   getMentorships()                          GET    /company/mentorship
 *   createMentorship(data)                    POST   /company/mentorship
 *   updateMentorship(id, data)                PUT    /company/mentorship/:id
 *   deleteMentorship(id)                      DELETE /company/mentorship/:id
 *   getMentorshipApplicants(id)               GET    /company/mentorship/:id/applicants
 *   updateMentorshipAppStatus(appId, data)    PUT    /company/mentorship/applications/:appId/status
 *
 * Messaging:
 *   sendMessage(sId, data)    POST   /company/message/:studentId
 */
export const companyAPI = {
  getProfile:    () => api.get("/company/profile"),
  updateProfile: (data) => api.put("/company/profile", data),

  getJobs:    () => api.get("/company/jobs"),
  createJob:  (data) => api.post("/company/jobs", data),
  updateJob:  (id, data) => api.put(`/company/jobs/${id}`, data),
  deleteJob:  (id) => api.delete(`/company/jobs/${id}`),

  getApplicants:   (id, params) => api.get(`/company/jobs/${id}/applicants`, { params }),
  updateAppStatus: (id, data) => api.put(`/company/applications/${id}/status`, data),

  getAnalytics: () => api.get("/company/analytics"),

  getMentorships:            () => api.get("/company/mentorship"),
  createMentorship:          (data) => api.post("/company/mentorship", data),
  updateMentorship:          (id, data) => api.put(`/company/mentorship/${id}`, data),
  deleteMentorship:          (id) => api.delete(`/company/mentorship/${id}`),
  getMentorshipApplicants:   (id) => api.get(`/company/mentorship/${id}/applicants`),
  updateMentorshipAppStatus: (appId, data) => api.put(`/company/mentorship/applications/${appId}/status`, data),

  sendMessage: (sId, data) => api.post(`/company/message/${sId}`, data),
};

/* ═══════════════════════════════════════════════════════════
   ADMIN API
   Base path: /api/admin
═══════════════════════════════════════════════════════════ */

/**
 * adminAPI — platform administration endpoints.
 *
 * Stats:
 *   getStats()                GET    /admin/stats
 *
 * User Management:
 *   getUsers(params)          GET    /admin/users        (?role=student filters to students)
 *   toggleSuspend(id)         PUT    /admin/users/:id/suspend
 *   deleteUser(id)            DELETE /admin/users/:id
 *
 * Read-only views:
 *   getCompanies()            GET    /admin/companies
 *   getAllJobs()               GET    /admin/jobs
 *   getApplications()         GET    /admin/applications
 *   getEnrollments()          GET    /admin/enrollments
 *   getCertificates()         GET    /admin/certificates
 *
 * Course Management (CRUD):
 *   getCourses()              GET    /admin/courses
 *   createCourse(data)        POST   /admin/courses
 *   updateCourse(id, data)    PUT    /admin/courses/:id
 *   deleteCourse(id)          DELETE /admin/courses/:id
 *   addLesson(id, data)       POST   /admin/courses/:id/lessons
 *   deleteLesson(cId, lId)    DELETE /admin/courses/:cId/lessons/:lId
 *
 * Assessment Management (CRUD):
 *   getAssessments()             GET    /admin/assessments
 *   createAssessment(data)       POST   /admin/assessments
 *   updateAssessment(id, data)   PUT    /admin/assessments/:id
 *   deleteAssessment(id)         DELETE /admin/assessments/:id
 *   getQuestions(id)             GET    /admin/assessments/:id/questions
 *   addQuestion(id, data)        POST   /admin/assessments/:id/questions
 *   deleteQuestion(aId, qId)     DELETE /admin/assessments/:aId/questions/:qId
 */
export const adminAPI = {
  getStats: () => api.get("/admin/stats"),
  getUsers: (params) => api.get("/admin/users", { params }),

  toggleSuspend: (id) => api.put(`/admin/users/${id}/suspend`),
  deleteUser:    (id) => api.delete(`/admin/users/${id}`),

  getCompanies:    () => api.get("/admin/companies"),
  getAllJobs:       () => api.get("/admin/jobs"),
  getApplications: () => api.get("/admin/applications"),
  getEnrollments:  () => api.get("/admin/enrollments"),

  getCourses:   () => api.get("/admin/courses"),
  createCourse: (data) => api.post("/admin/courses", data),
  updateCourse: (id, data) => api.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
  addLesson:    (id, data) => api.post(`/admin/courses/${id}/lessons`, data),
  deleteLesson: (cId, lId) => api.delete(`/admin/courses/${cId}/lessons/${lId}`),

  getAssessments:   () => api.get("/admin/assessments"),
  createAssessment: (data) => api.post("/admin/assessments", data),
  updateAssessment: (id, data) => api.put(`/admin/assessments/${id}`, data),
  deleteAssessment: (id) => api.delete(`/admin/assessments/${id}`),
  getQuestions:     (id) => api.get(`/admin/assessments/${id}/questions`),
  addQuestion:      (id, data) => api.post(`/admin/assessments/${id}/questions`, data),
  deleteQuestion:   (aId, qId) => api.delete(`/admin/assessments/${aId}/questions/${qId}`),

  getCertificates: () => api.get("/admin/certificates"),
};
