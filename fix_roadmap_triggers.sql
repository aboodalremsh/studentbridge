-- ============================================================
--  StudentBridge v2.0 — Roadmap Steps Fix
--  Run ONCE before starting the backend:
--    mysql -u root -p studentbridge2 < fix_roadmap_triggers.sql
-- ============================================================

-- Insert all 7 steps (INSERT IGNORE = safe if rows already exist)
INSERT IGNORE INTO roadmap_steps (id, title, description, trigger_event, order_index) VALUES
(1, 'Complete Your Profile',         'Fill in your personal info, skills, and upload your CV',     'profile_completed', 1),
(2, 'Take a Skill Assessment',       'Attempt any skill assessment to validate your knowledge',    'assessment_taken',  2),
(3, 'Browse Job Listings',           'Explore available jobs and internships on the job board',    'jobs_browsed',      3),
(4, 'Submit Your First Application', 'Apply to at least one job that matches your skills',         'first_application', 4),
(5, 'Enroll in a Course',            'Join a Learning Hub course to build new skills',             'first_enrollment',  5),
(6, 'Complete a Course',             'Finish all lessons in a course and earn your certificate',   'course_completed',  6),
(7, 'Get Hired',                     'Receive an accepted application and land your first role',   'hired',             7);

-- Patch trigger_event on any rows that already exist but have NULL/empty trigger
UPDATE roadmap_steps SET trigger_event = 'profile_completed' WHERE order_index = 1 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'assessment_taken'  WHERE order_index = 2 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'jobs_browsed'      WHERE order_index = 3 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'first_application' WHERE order_index = 4 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'first_enrollment'  WHERE order_index = 5 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'course_completed'  WHERE order_index = 6 AND (trigger_event IS NULL OR trigger_event = '');
UPDATE roadmap_steps SET trigger_event = 'hired'             WHERE order_index = 7 AND (trigger_event IS NULL OR trigger_event = '');

-- Verify
SELECT id, title, trigger_event, order_index FROM roadmap_steps ORDER BY order_index;
