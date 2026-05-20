# StudentBridge — Feature-to-File Mapping Guide

> This document maps every major feature to the exact files that implement it.
> Use it to quickly find where any feature lives in the codebase.

---

## FEATURE: Authentication & Authorization

**Frontend Files:**
- `frontend/src/context/AuthContext.js` — global auth state, token persistence, saveAuth(), logout()
- `frontend/src/components/common/ProtectedRoute.js` — route guard (role check + redirect)
- `frontend/src/pages/auth/Login.js` — login form
- `frontend/src/pages/auth/Register.js` — registration form (student or company)
- `frontend/src/pages/auth/ForgotPassword.js` — email input for reset request
- `frontend/src/pages/auth/ResetPassword.js` — new password form using reset token
- `frontend/src/services/api.js` — Axios instance (Authorization header set here)
- `frontend/src/services/index.js` — `authAPI` methods

**Backend Files:**
- `backend/controllers/authController.js` — register, login, getMe, forgotPassword, resetPassword, awardPoints
- `backend/middleware/auth.js` — protect() (JWT verify + DB check), authorize() (RBAC)
- `backend/routes/auth.js` — route definitions for /api/auth/*

**Database Tables:** `users`

**Purpose:**
JWT-based authentication. Tokens stored in localStorage, attached as Bearer header.
Role-based access control enforces student / company / admin separation.
Password reset uses crypto.randomBytes tokens stored in the users table with 15-minute expiry.

---

## FEATURE: Student Profile

**Frontend Files:**
- `frontend/src/pages/student/StudentProfile.js` — profile editor with avatar upload

**Backend Files:**
- `backend/controllers/studentController.js` — getProfile(), updateProfile()
- `backend/routes/student.js` — GET/PUT /api/student/profile

**Database Tables:** `student_profiles`, `users`

**Purpose:**
Students maintain their profile (name, university, major, skills, bio, GitHub/LinkedIn,
experience years, avatar). Avatar is stored as a compressed base64 string in a MEDIUMTEXT column.
Profile completion percentage drives recommendations and the career roadmap.

---

## FEATURE: Company Profile

**Frontend Files:**
- `frontend/src/pages/company/CompanyProfile.js` — company profile editor with logo upload

**Backend Files:**
- `backend/controllers/companyController.js` — getProfile(), updateProfile()
- `backend/routes/company.js` — GET/PUT /api/company/profile

**Database Tables:** `company_profiles`, `users`

**Purpose:**
Companies manage their brand profile (name, industry, location, website, description,
social links, logo). Logo stored as MEDIUMTEXT. Profile shown to students in job modals.

---

## FEATURE: Job Posting & Browsing

**Frontend Files:**
- `frontend/src/pages/student/BrowseJobs.js` — job list with search/filter, apply modal, company modal
- `frontend/src/pages/student/MyApplications.js` — student's application history
- `frontend/src/pages/company/ManageJobs.js` — company CRUD for job postings
- `frontend/src/pages/company/Applicants.js` — company views applicants per job

**Backend Files:**
- `backend/controllers/studentController.js` — browseJobs(), applyToJob(), getMyApplications()
- `backend/controllers/companyController.js` — getMyJobs(), createJob(), updateJob(), deleteJob(), getApplicants(), updateApplicationStatus()
- `backend/controllers/jobController.js` — public job listing
- `backend/routes/student.js` — /api/student/jobs, /api/student/jobs/:id/apply, /api/student/applications
- `backend/routes/company.js` — /api/company/jobs, /api/company/applications
- `backend/routes/jobs.js` — /api/jobs (public)

**Database Tables:** `jobs`, `applications`, `student_profiles`, `company_profiles`

**Purpose:**
Students browse active jobs with keyword search and job-type filter.
A skill-match percentage is calculated per job by comparing the student's skills
against the job requirements. Companies manage the full job lifecycle and update
applicant statuses (applied → interviewed → hired/rejected).

---

## FEATURE: Smart Job Matching (Skill Match Score)

**Frontend Files:**
- `frontend/src/pages/student/BrowseJobs.js` — displays match % badge per job

**Backend Files:**
- `backend/controllers/studentController.js` — calcMatchScore() helper function
- `backend/controllers/companyController.js` — calcMatch() helper function
- `backend/controllers/aiController.js` — getJobMatch() (AI-powered, per specific job)

**Purpose:**
Compares a comma-separated student skills string against comma-separated job requirements.
Uses substring matching (skill.includes(requirement)) so 'Node.js' matches 'node'.
Returns 0-100 percentage. Used to sort applicants on the company side.

---

## FEATURE: Learning Hub (Courses & Lessons)

**Frontend Files:**
- `frontend/src/pages/student/LearningHub.js` — course catalogue with filters
- `frontend/src/pages/student/CourseDetails.js` — course overview and enroll button
- `frontend/src/pages/student/CoursePlayer.js` — lesson content viewer with completion tracking
- `frontend/src/pages/student/Checkout.js` — Visa payment flow for paid courses
- `frontend/src/pages/student/MyCourses.js` — enrolled courses with progress bars

**Backend Files:**
- `backend/controllers/learningController.js` — getCourses, getCourse, enrollCourse, getCourseLessons, completeLesson, getMyCourses, getRecommendations
- `backend/routes/learning.js` — /api/learning/* routes

**Database Tables:** `courses`, `lessons`, `enrollments`, `lesson_progress`

**Purpose:**
Full course lifecycle: browse → details → checkout → enroll → play lessons → complete.
Paid courses require mock Visa card validation. Enrollment awards 20 points.
Lesson completion is tracked per student. Course completion auto-issues a certificate
and awards 100 points.

---

## FEATURE: Certificates

**Frontend Files:**
- `frontend/src/pages/student/Certificates.js` — displays earned certificates

**Backend Files:**
- `backend/controllers/learningController.js` — getMyCertificates(), verifyCertificate(), generateUID()
- `backend/routes/learning.js` — /api/learning/my-certificates, /api/learning/certificates/:uid

**Database Tables:** `certificates`, `courses`, `student_profiles`

**Purpose:**
Certificates are auto-issued when a student completes all lessons in a course.
Each certificate has a unique UID (crypto.randomBytes). Anyone can verify a certificate
publicly at GET /api/learning/certificates/:uid.

---

## FEATURE: AI Chatbot (Real-Time)

**Frontend Files:**
- `frontend/src/pages/student/Chat.js` — chat UI with message list and input
- `frontend/src/socket.js` — Socket.io client singleton

**Backend Files:**
- `backend/controllers/chatController.js` — chatWithAI() — builds context from DB, calls GROQ
- `backend/routes/chatRoutes.js` — POST /api/chat
- `backend/config/groqClient.js` — shared GROQ client
- `backend/server.js` — Socket.io setup and userSockets map

**Database Tables:** `chat_history`, `student_profiles`, `jobs`, `courses`, `applications`

**Purpose:**
Students chat with an AI assistant powered by GROQ's Llama model.
The controller dynamically injects the student's profile and relevant DB data
(jobs, courses, applications) into the system prompt based on message content.
Socket.io enables real-time connection management.

---

## FEATURE: CV Analyzer (AI)

**Frontend Files:**
- `frontend/src/pages/student/CVAnalyzer.js` — text paste area + analysis result display

**Backend Files:**
- `backend/controllers/aiController.js` — analyzeCV(), runCVAnalysis(), getCVHistory()
- `backend/routes/ai.js` — POST /api/ai/cv/analyze, GET /api/ai/cv/history

**Database Tables:** `cv_analysis_history`

**Purpose:**
Students paste CV text. The backend uses keyword analysis (not GROQ) to score it 0-100,
identify section coverage, detect technical keywords, check action verbs and length,
and generate improvement suggestions. Results are saved to history for tracking progress.

---

## FEATURE: AI Career Advisor

**Frontend Files:**
- `frontend/src/pages/student/AIAdvisor.js` — goal dropdown, recommendations display

**Backend Files:**
- `backend/controllers/aiController.js` — getCareerAdvice(), GOAL_CONFIG map
- `backend/routes/ai.js` — GET /api/ai/career-advice?goal=<value>

**Database Tables:** `student_profiles`, `applications`, `enrollments`, `certificates`, `student_points`

**Purpose:**
Students select one of 8 career goals (frontend, backend, fullstack, data science, etc.).
The backend compares the goal's required skills against the student's actual skills,
returns personalized skill gaps (with course recommendations) and career path match percentages.
Also shows general recommendations based on profile completion and activity stats.

---

## FEATURE: Career Roadmap

**Frontend Files:**
- `frontend/src/pages/student/Roadmap.js` — 7-step visual progress tracker

**Backend Files:**
- `backend/controllers/studentController.js` — getRoadmap(), updateRoadmapStep()
- `backend/routes/student.js` — GET/PUT /api/student/roadmap

**Database Tables:** `roadmap_steps`, `roadmap_progress`

**Purpose:**
7 fixed roadmap steps: Profile → Assessment → Browse Jobs → Apply → Enroll → Complete Course → Get Hired.
Steps are automatically completed by backend triggers (e.g., applying to a job auto-completes "Apply").
Students can also manually mark steps in progress or complete.

---

## FEATURE: Skill Assessments (MCQ)

**Frontend Files:**
- `frontend/src/pages/student/Assessments.js` — assessment list + quiz interface

**Backend Files:**
- `backend/controllers/studentController.js` — getAssessments(), getAssessmentQuestions(), submitAssessment()
- `backend/controllers/adminController.js` — CRUD for assessments and questions
- `backend/routes/student.js` — GET/POST /api/student/assessments
- `backend/routes/admin.js` — /api/admin/assessments

**Database Tables:** `assessments`, `assessment_questions`, `assessment_results`

**Purpose:**
Admin creates MCQ assessments with question sets. Students take them and get a score.
Passing (≥60%) awards 25 points. Results are stored in assessment_results.

---

## FEATURE: Points & Badges (Gamification)

**Frontend Files:**
- `frontend/src/pages/student/BadgesPoints.js` — total points, history, all badges (earned/locked)

**Backend Files:**
- `backend/controllers/authController.js` — awardPoints() shared helper
- `backend/controllers/studentController.js` — getPoints(), getBadges()
- `backend/routes/student.js` — GET /api/student/points, GET /api/student/badges

**Database Tables:** `student_points`, `badges`, `student_badges`

**Purpose:**
Every significant student action earns points. When total points hit a badge's
trigger_at threshold, the badge is automatically awarded. INSERT IGNORE prevents duplicates.
Badges: First Step (0pts), Rising Star (50), Go-Getter (100), Learner (200), Achiever (300), Champion (500).

**Points schedule:**
| Action | Points |
|--------|--------|
| Complete profile | +30 |
| Pass assessment | +25 |
| Apply to job | +15 |
| Enroll in course | +20 |
| Complete course | +100 |
| Analyze CV | +10 |
| Get hired | +50 |

---

## FEATURE: Mentorship Programs

**Frontend Files:**
- `frontend/src/pages/student/Mentorship.js` — browse and apply to programs
- `frontend/src/pages/company/Mentorship.js` — full CRUD + applicant management

**Backend Files:**
- `backend/controllers/studentController.js` — getMentorshipPrograms(), applyToMentorship(), getMyMentorshipApplications()
- `backend/controllers/companyController.js` — getMentorships(), createMentorship(), updateMentorship(), deleteMentorship(), getMentorshipApplicants(), updateMentorshipStatus()
- `backend/routes/student.js` — /api/student/mentorship
- `backend/routes/company.js` — /api/company/mentorship

**Database Tables:** `mentorship_programs`, `mentorship_applications`

**Purpose:**
Companies create mentorship programs with capacity limits. Students apply with a message.
Companies review applications and accept/reject. Capacity is enforced at the backend.
Both student and company receive notifications on key events.

---

## FEATURE: Notifications

**Frontend Files:**
- `frontend/src/pages/student/Notifications.js` — notification centre

**Backend Files:**
- `backend/controllers/studentController.js` — getNotifications(), markAllRead()
- Several controllers insert notifications as side-effects of actions
- `backend/routes/student.js` — /api/student/notifications

**Database Tables:** `notifications`

**Purpose:**
Notifications are created automatically by the backend during key events:
job status changes, mentorship accept/reject, course enrollment, welcome message, etc.
Students see them in the Notifications page and can mark all as read.

---

## FEATURE: Company Analytics

**Frontend Files:**
- `frontend/src/pages/company/Analytics.js` — per-job and company-wide stats

**Backend Files:**
- `backend/controllers/companyController.js` — getAnalytics()
- `backend/routes/company.js` — GET /api/company/analytics

**Database Tables:** `jobs`, `applications`

**Purpose:**
Shows each job's applicant counts by status (applied, interviewed, hired, rejected),
average skill match score, and company-wide totals.

---

## FEATURE: Admin Dashboard

**Frontend Files:**
- `frontend/src/pages/admin/AdminDashboard.js` — platform overview
- `frontend/src/pages/admin/AdminUsers.js` — user management (suspend/delete)
- `frontend/src/pages/admin/AdminCompanies.js` — company list
- `frontend/src/pages/admin/AdminJobs.js` — all jobs overview
- `frontend/src/pages/admin/AdminCourses.js` — course + lesson CRUD
- `frontend/src/pages/admin/AdminAssessments.js` — assessment + question CRUD
- `frontend/src/pages/admin/AdminCertificates.js` — certificate registry
- `frontend/src/pages/admin/AdminStats.js` — detailed platform statistics with CSV export
- `frontend/src/pages/admin/AdminApplications.js` — all job applications
- `frontend/src/pages/admin/AdminEnrollments.js` — all course enrollments

**Backend Files:**
- `backend/controllers/adminController.js` — all admin operations
- `backend/routes/admin.js` — /api/admin/* routes

**Database Tables:** All 23 tables

**Purpose:**
Full platform management. Admin can view all data, manage users (suspend/unsuspend/delete),
create/edit/delete courses and assessments, and export statistics to CSV.
Admin role cannot suspend or delete other admins.

---

## FEATURE: Password Reset via Email

**Frontend Files:**
- `frontend/src/pages/auth/ForgotPassword.js`
- `frontend/src/pages/auth/ResetPassword.js`

**Backend Files:**
- `backend/controllers/authController.js` — forgotPassword(), resetPassword()
- `backend/emailService.js` — simple SendGrid wrapper
- `backend/utils/sendEmail.js` — enhanced SendGrid wrapper with replyTo
- `backend/routes/auth.js` — POST /api/auth/forgot-password, /api/auth/reset-password/:token

**Database Tables:** `users` (reset_token, reset_token_expire columns)

**Purpose:**
Student requests a reset link. Backend generates a 64-char random hex token,
stores it with a 15-minute expiry, and emails a reset link via SendGrid.
The frontend reads the token from the URL and POSTs the new password.
Token is cleared after use to prevent replay attacks.

---

## FEATURE: Contact Form

**Frontend Files:**
- `frontend/src/pages/public/Contact.js`

**Backend Files:**
- `backend/routes/contact.js` — POST /api/contact
- `backend/utils/sendEmail.js` — emails admin

**Database Tables:** `contact_messages` (not in schema.sql — may need manual creation)

**Purpose:**
Public contact form. Saves the message to DB and emails the admin (RECEIVER_EMAIL in .env).
The replyTo field is set to the user's email so the admin can reply directly.

---

## FEATURE: Database Connection & Schema

**Backend Files:**
- `backend/config/db.js` — mysql2/promise connection pool
- `schema.sql` — complete 23-table database schema + seed data
- `alter_image_columns.sql` — migration to change avatar_url/logo_url to MEDIUMTEXT

**Database Tables:** All 23 tables (users, student_profiles, company_profiles, jobs, applications,
courses, lessons, enrollments, lesson_progress, certificates, assessments, assessment_questions,
assessment_results, roadmap_steps, roadmap_progress, student_points, badges, student_badges,
chat_history, cv_analysis_history, notifications, mentorship_programs, mentorship_applications)

**Purpose:**
mysql2/promise pool with 10 connections. testConnection() verifies DB at startup.
schema.sql creates all tables and seeds demo users, courses, badges, and roadmap steps.

---

## FEATURE: AI Integration (GROQ)

**Backend Files:**
- `backend/config/groqClient.js` — OpenAI SDK pointed at GROQ API
- `backend/controllers/aiController.js` — chat, CV analysis, career advice, job match
- `backend/controllers/chatController.js` — real-time chat with dynamic context

**Purpose:**
GROQ provides fast LLM inference. Uses the official OpenAI npm SDK with a custom baseURL.
The model llama-3.1-8b-instant is set as GROQ_MODEL in groqClient.js — change in one place to upgrade.
API key in .env as GROQ_API_KEY.

---

## FEATURE: Real-Time Chat (Socket.io)

**Frontend Files:**
- `frontend/src/socket.js` — singleton io() client
- `frontend/src/pages/student/Chat.js` — chat UI

**Backend Files:**
- `backend/server.js` — Socket.io server setup, userSockets map
- `backend/routes/chatRoutes.js` — POST /api/chat route
- `backend/controllers/chatController.js` — chatWithAI()

**Purpose:**
Socket.io is used for real-time connection tracking. The userSockets map stores
userId → socketId so the server can push messages to specific users in the future.
The actual AI response comes via HTTP (POST /api/chat), not via socket events.

---

## FEATURE: Image Upload (Avatar & Logo)

**Frontend Files:**
- `frontend/src/pages/student/StudentProfile.js` — canvas compression + base64 encoding
- `frontend/src/pages/company/CompanyProfile.js` — same approach for logo

**Backend Files:**
- `backend/controllers/studentController.js` — stores avatar_url string
- `backend/controllers/companyController.js` — stores logo_url string

**Database Tables:** `student_profiles.avatar_url MEDIUMTEXT`, `company_profiles.logo_url MEDIUMTEXT`

**Purpose:**
Images are compressed client-side using the HTML5 Canvas API to reduce size,
then encoded as base64 data URLs and stored directly in MySQL MEDIUMTEXT columns.
The alter_image_columns.sql migration upgrades these columns from VARCHAR if needed.

---

## FEATURE: Frontend Routing

**Frontend Files:**
- `frontend/src/App.js` — all 40+ route definitions
- `frontend/src/components/common/ProtectedRoute.js` — auth + role guard

**Purpose:**
React Router v6. All protected routes use `<ProtectedRoute roles={[...]}>`.
The `roles` prop (not `allowedRoles`) is the correct prop name.
Fallback `<Route path="*">` redirects all unknown URLs to Home.

---

## FEATURE: API Service Layer

**Frontend Files:**
- `frontend/src/services/api.js` — Axios instance with baseURL
- `frontend/src/services/index.js` — all named API exports (authAPI, studentAPI, learningAPI, companyAPI, adminAPI)

**Purpose:**
All API calls go through the named service objects. Import path is always:
`import { studentAPI } from '../../services'`
Never `from '../../services/index'` or `from '../../api/services'`.

---

## FEATURE: Design System (CSS)

**Frontend Files:**
- `frontend/src/styles/global.css` — all CSS custom properties, utility classes, component styles

**Purpose:**
Dark theme design system using CSS custom properties (--bg-base, --accent-primary, etc.).
CSS classes cover layout (.app-shell), cards (.card), buttons (.btn, .btn-primary),
forms (.form-group), badges (.badge-pending), progress bars (.progress-bar + .progress-fill),
alerts (.alert-error), tables (.table-wrap), modals (.modal-overlay), and animations (.fade-up).

---

*Generated for StudentBridge v2.0 — sb2_fixed/ — Final Version*
