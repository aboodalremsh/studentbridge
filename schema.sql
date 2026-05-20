-- ============================================================
--  StudentBridge v2.0 — Extra Seed Data
--  Run AFTER schema.sql:
--  mysql -u root -p studentbridge2 < seed_more_data.sql
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. USERS  (students + companies — password: "password")
-- ============================================================
INSERT IGNORE INTO users (email, password_hash, role) VALUES
-- Students
('sara.ali@student.edu',        '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
('omar.hassan@student.edu',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
('lena.khoury@student.edu',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
('karim.nassar@student.edu',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
('maya.saleh@student.edu',      '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
('jad.rami@student.edu',        '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'),
-- Companies
('hr@techcorp.com',             '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company'),
('jobs@digitalnova.com',        '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company'),
('recruit@futuresoft.com',      '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company'),
('team@cloudbuild.io',          '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company'),
('careers@databridge.ai',       '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company'),
('hello@pixelstudio.design',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'company');

-- ============================================================
-- 2. STUDENT PROFILES
-- ============================================================
INSERT IGNORE INTO student_profiles
  (user_id, full_name, university, major, skills, bio, experience_years)
VALUES
(
  (SELECT id FROM users WHERE email='sara.ali@student.edu'),
  'Sara Ali', 'Lebanese American University', 'Computer Science',
  'JavaScript,React,Node.js,MySQL,Git',
  'Passionate frontend developer who loves building clean user interfaces.',
  1
),
(
  (SELECT id FROM users WHERE email='omar.hassan@student.edu'),
  'Omar Hassan', 'American University of Beirut', 'Software Engineering',
  'Python,Django,Machine Learning,SQL,Docker',
  'Backend engineer interested in AI and data-driven products.',
  2
),
(
  (SELECT id FROM users WHERE email='lena.khoury@student.edu'),
  'Lena Khoury', 'Notre Dame University', 'Information Systems',
  'UI/UX Design,Figma,HTML,CSS,Adobe XD',
  'Creative designer focused on crafting accessible and beautiful experiences.',
  1
),
(
  (SELECT id FROM users WHERE email='karim.nassar@student.edu'),
  'Karim Nassar', 'Lebanese University', 'Data Science',
  'Python,Pandas,NumPy,Machine Learning,Tableau',
  'Data science enthusiast with a focus on business analytics.',
  0
),
(
  (SELECT id FROM users WHERE email='maya.saleh@student.edu'),
  'Maya Saleh', 'Holy Spirit University of Kaslik', 'Business & IT',
  'Project Management,SQL,Excel,Power BI,Scrum',
  'Bridging business and technology to drive meaningful results.',
  1
),
(
  (SELECT id FROM users WHERE email='jad.rami@student.edu'),
  'Jad Rami', 'Beirut Arab University', 'Computer Engineering',
  'C++,Java,React Native,Firebase,Linux',
  'Mobile and systems developer with a passion for performance.',
  2
);

-- ============================================================
-- 3. COMPANY PROFILES
-- ============================================================
INSERT IGNORE INTO company_profiles
  (user_id, company_name, industry, location, website, description, employee_count, founded_year)
VALUES
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'TechCorp Solutions', 'Software Development', 'Beirut, Lebanon',
  'https://techcorp.com',
  'A leading software company delivering enterprise solutions across MENA. We specialize in cloud-native applications and digital transformation.',
  250, 2012
),
(
  (SELECT id FROM users WHERE email='jobs@digitalnova.com'),
  'Digital Nova', 'Digital Marketing & Tech', 'Dubai, UAE',
  'https://digitalnova.com',
  'Digital Nova combines creative design and cutting-edge technology to help brands grow online. We build products people love.',
  80, 2017
),
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'FutureSoft', 'FinTech', 'Riyadh, Saudi Arabia',
  'https://futuresoft.com',
  'FutureSoft is a FinTech pioneer building the next generation of payment and banking solutions across the Gulf region.',
  320, 2015
),
(
  (SELECT id FROM users WHERE email='team@cloudbuild.io'),
  'CloudBuild', 'Cloud Infrastructure', 'Amman, Jordan',
  'https://cloudbuild.io',
  'CloudBuild provides DevOps, infrastructure, and cloud consulting services. We help startups and enterprises scale reliably.',
  45, 2019
),
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'DataBridge AI', 'Artificial Intelligence', 'Beirut, Lebanon',
  'https://databridge.ai',
  'DataBridge AI builds intelligent data pipelines and ML systems that turn raw data into business value for clients across industries.',
  60, 2020
),
(
  (SELECT id FROM users WHERE email='hello@pixelstudio.design'),
  'Pixel Studio', 'UX/UI Design', 'Beirut, Lebanon',
  'https://pixelstudio.design',
  'Pixel Studio is a boutique design agency crafting world-class digital products — from brand identity to full product design systems.',
  25, 2018
);

-- ============================================================
-- 4. JOBS
-- ============================================================
INSERT IGNORE INTO jobs
  (company_id, title, description, requirements, location, type, salary_range, deadline, is_active, is_internship)
VALUES

-- TechCorp Solutions
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'Full Stack Developer',
  'Build and maintain scalable web applications using React and Node.js. You will work with a cross-functional team to deliver features end-to-end.',
  'React,Node.js,MySQL,Git,REST API',
  'Beirut, Lebanon', 'full-time', '$2,000 – $3,500/month', '2025-08-31', 1, 0
),
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'Junior Frontend Developer',
  'Join our product team to build responsive UIs. Great opportunity for recent graduates to grow fast in a structured environment.',
  'HTML,CSS,JavaScript,React',
  'Beirut, Lebanon', 'full-time', '$1,200 – $1,800/month', '2025-07-15', 1, 0
),
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'Frontend Internship',
  'A 3-month paid internship for students interested in React development. You will build real features used by thousands of users.',
  'HTML,CSS,JavaScript,React basics',
  'Beirut, Lebanon (Hybrid)', 'internship', '$500/month', '2025-06-30', 1, 1
),
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'Backend Engineer',
  'Design and implement REST APIs, manage databases, and ensure scalability of our core backend services.',
  'Node.js,Express,MySQL,Redis,Docker',
  'Beirut, Lebanon', 'full-time', '$2,500 – $4,000/month', '2025-09-01', 1, 0
),

-- Digital Nova
(
  (SELECT id FROM users WHERE email='jobs@digitalnova.com'),
  'UI/UX Designer',
  'Design beautiful and user-centered interfaces for our web and mobile products. You will own the full design process from research to delivery.',
  'Figma,Adobe XD,Wireframing,Prototyping,User Research',
  'Dubai, UAE (Remote OK)', 'full-time', '$2,200 – $3,800/month', '2025-08-01', 1, 0
),
(
  (SELECT id FROM users WHERE email='jobs@digitalnova.com'),
  'React Native Developer',
  'Build cross-platform mobile apps for iOS and Android using React Native. Experience with Firebase is a plus.',
  'React Native,JavaScript,Firebase,REST APIs',
  'Dubai, UAE', 'full-time', '$2,500 – $4,200/month', '2025-07-31', 1, 0
),
(
  (SELECT id FROM users WHERE email='jobs@digitalnova.com'),
  'Design Internship',
  'Work alongside senior designers to create UI components, mockups, and brand assets. Portfolio required.',
  'Figma,Adobe Illustrator,Creativity',
  'Remote', 'internship', '$400/month', '2025-06-15', 1, 1
),

-- FutureSoft
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'FinTech Software Engineer',
  'Develop secure financial applications and payment integrations. You will work on systems handling millions of transactions daily.',
  'Java,Spring Boot,MySQL,REST APIs,Security',
  'Riyadh, Saudi Arabia', 'full-time', '$3,500 – $6,000/month', '2025-09-30', 1, 0
),
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'Data Analyst',
  'Analyze transactional data, build dashboards, and provide insights that directly influence product decisions.',
  'SQL,Python,Tableau,Excel,Power BI',
  'Riyadh, Saudi Arabia (Hybrid)', 'full-time', '$2,000 – $3,200/month', '2025-08-15', 1, 0
),
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'QA Engineer',
  'Ensure software quality through manual and automated testing. Build test suites and own the quality process for our payment platform.',
  'Selenium,Postman,SQL,Test Planning,Bug Tracking',
  'Riyadh, Saudi Arabia', 'full-time', '$1,800 – $2,800/month', '2025-07-20', 1, 0
),
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'Backend Developer Internship',
  'Get hands-on experience building FinTech APIs under the mentorship of senior engineers. 6-month program.',
  'Java or Python,SQL,REST APIs basics',
  'Riyadh, Saudi Arabia', 'internship', '$700/month', '2025-06-30', 1, 1
),

-- CloudBuild
(
  (SELECT id FROM users WHERE email='team@cloudbuild.io'),
  'DevOps Engineer',
  'Manage CI/CD pipelines, cloud infrastructure (AWS/GCP), and container orchestration. Help clients achieve 99.9% uptime.',
  'Docker,Kubernetes,AWS,Linux,CI/CD,Terraform',
  'Amman, Jordan (Remote OK)', 'full-time', '$3,000 – $5,500/month', '2025-10-01', 1, 0
),
(
  (SELECT id FROM users WHERE email='team@cloudbuild.io'),
  'Cloud Solutions Architect',
  'Design scalable cloud architectures for enterprise clients. Lead technical discovery sessions and produce detailed architecture diagrams.',
  'AWS,Azure,System Design,Networking,Docker',
  'Amman, Jordan', 'full-time', '$4,000 – $7,000/month', '2025-09-15', 1, 0
),
(
  (SELECT id FROM users WHERE email='team@cloudbuild.io'),
  'Junior DevOps Internship',
  'Learn Linux administration, Docker basics, and CI/CD under the guidance of our senior DevOps team.',
  'Linux basics,Git,Curiosity',
  'Remote', 'internship', '$450/month', '2025-07-01', 1, 1
),

-- DataBridge AI
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'Machine Learning Engineer',
  'Build and deploy ML models that power our AI products. Work across the full ML pipeline from data prep to production deployment.',
  'Python,TensorFlow,PyTorch,SQL,MLOps',
  'Beirut, Lebanon', 'full-time', '$3,000 – $5,000/month', '2025-08-31', 1, 0
),
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'Data Scientist',
  'Turn messy data into clean insights. Build predictive models, write data pipelines, and communicate findings to non-technical stakeholders.',
  'Python,Pandas,Scikit-learn,SQL,Tableau',
  'Beirut, Lebanon (Hybrid)', 'full-time', '$2,500 – $4,000/month', '2025-09-01', 1, 0
),
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'AI Research Internship',
  'Assist the research team with literature reviews, dataset preparation, and model experimentation.',
  'Python,NumPy,Pandas,Mathematics',
  'Beirut, Lebanon', 'internship', '$600/month', '2025-07-15', 1, 1
),
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'Data Engineer',
  'Design and maintain data pipelines, ETL processes, and data warehouses that feed our ML systems.',
  'Python,Spark,Airflow,SQL,AWS S3',
  'Beirut, Lebanon', 'full-time', '$2,800 – $4,500/month', '2025-10-15', 1, 0
),

-- Pixel Studio
(
  (SELECT id FROM users WHERE email='hello@pixelstudio.design'),
  'Senior UX Designer',
  'Lead the UX process for client projects — from user research and journey maps to high-fidelity prototypes and handoff.',
  'Figma,User Research,Prototyping,Design Systems,Communication',
  'Beirut, Lebanon', 'full-time', '$2,500 – $4,000/month', '2025-08-01', 1, 0
),
(
  (SELECT id FROM users WHERE email='hello@pixelstudio.design'),
  'Brand Identity Designer',
  'Create logos, typography systems, and brand guidelines for startups and enterprises across the MENA region.',
  'Adobe Illustrator,Adobe Photoshop,Typography,Branding',
  'Beirut, Lebanon', 'full-time', '$1,800 – $3,000/month', '2025-07-31', 1, 0
),
(
  (SELECT id FROM users WHERE email='hello@pixelstudio.design'),
  'Design Intern',
  'Support client projects by creating social media assets, UI components, and presentation decks.',
  'Figma,Canva,Basic Photoshop',
  'Beirut, Lebanon', 'internship', '$350/month', '2025-06-20', 1, 1
);

-- ============================================================
-- 5. COURSES  (6 new courses — IDs 7–12)
-- ============================================================
INSERT IGNORE INTO courses
  (id, title, description, category, level, duration, price, instructor, skills_taught, is_active)
VALUES
(7,  'TypeScript Essentials',
     'Add type safety to your JavaScript projects. Learn interfaces, generics, and how TypeScript improves large codebases.',
     'Programming', 'intermediate', '9 hours', 34.99, 'Dr. Ahmed Hassan',
     'TypeScript,JavaScript,OOP,Interfaces', 1),

(8,  'Full Stack Project: Build a Job Board',
     'Build a complete job board app from scratch using React, Node.js, Express, and MySQL — then deploy it to the cloud.',
     'Full Stack', 'advanced', '25 hours', 79.99, 'Mark Johnson',
     'React,Node.js,MySQL,Express,REST API,Deployment', 1),

(9,  'Python for Beginners',
     'Start your programming journey with Python. Cover variables, loops, functions, and small projects from day one.',
     'Programming', 'beginner', '10 hours', 0.00, 'Dr. Amina Yusuf',
     'Python,Programming Basics,Functions,Loops', 1),

(10, 'Data Visualization with Python',
     'Turn raw data into compelling charts and dashboards using Matplotlib, Seaborn, and Plotly.',
     'Data Science', 'intermediate', '8 hours', 44.99, 'Dr. Khaled Nasser',
     'Python,Matplotlib,Seaborn,Plotly,Data Analysis', 1),

(11, 'Figma: UI Design from Scratch',
     'Learn Figma from zero — components, auto-layout, design systems, and handing off to developers.',
     'Design', 'beginner', '7 hours', 24.99, 'Lena Fischer',
     'Figma,Components,Auto-layout,Design Systems,Prototyping', 1),

(12, 'Docker & Kubernetes for Developers',
     'Containerize your applications and orchestrate them at scale. Master Docker Compose and Kubernetes deployments.',
     'DevOps', 'intermediate', '12 hours', 54.99, 'Sarah Mitchell',
     'Docker,Kubernetes,DevOps,CI/CD,Linux', 1);

-- ============================================================
-- 6. LESSONS  (fill missing courses 4–6, plus all of 7–12)
-- ============================================================
INSERT IGNORE INTO lessons (course_id, title, content, duration, order_index) VALUES

-- Course 4: Database Design with MySQL
(4,'Introduction to Relational Databases','What are databases, tables, rows and columns? Why MySQL?','40 min',1),
(4,'Writing SQL Queries','SELECT, WHERE, ORDER BY, LIMIT — from basic to intermediate queries.','55 min',2),
(4,'Joins and Relationships','INNER JOIN, LEFT JOIN, many-to-many relationships with bridge tables.','60 min',3),
(4,'Normalization','1NF, 2NF, 3NF — how to design clean schemas that avoid redundancy.','50 min',4),
(4,'Indexes and Performance','What indexes do, when to use them, and how to read EXPLAIN output.','45 min',5),

-- Course 5: Python Data Science
(5,'Python Refresher for Data Science','NumPy arrays, list comprehensions, and file I/O for data work.','50 min',1),
(5,'Data Wrangling with Pandas','Load CSV files, filter rows, handle missing values, and merge datasets.','70 min',2),
(5,'Exploratory Data Analysis','Describe your data with statistics and spot patterns before modeling.','60 min',3),
(5,'Machine Learning Basics with Scikit-learn','Train your first classifier — Linear Regression and Decision Trees.','80 min',4),
(5,'Capstone: Salary Prediction Model','End-to-end project: clean data, train, evaluate, and interpret a model.','90 min',5),

-- Course 6: UI/UX Design Principles
(6,'Design Thinking','Empathize, define, ideate, prototype, test — the full design thinking loop.','45 min',1),
(6,'User Research Methods','Interviews, surveys, and usability tests that reveal real user needs.','50 min',2),
(6,'Wireframing Fundamentals','Low-fidelity sketches to high-fidelity wireframes using Figma.','55 min',3),
(6,'Visual Design Basics','Typography, color theory, spacing, and visual hierarchy.','60 min',4),
(6,'Prototyping & User Testing','Build clickable prototypes and run your first usability test.','50 min',5),

-- Course 7: TypeScript Essentials
(7,'Why TypeScript?','The problems TypeScript solves and how it compiles to JavaScript.','40 min',1),
(7,'Types, Interfaces & Enums','Primitive types, custom interfaces, union types, and enums.','55 min',2),
(7,'Functions & Generics','Typed function signatures, optional params, and powerful generics.','60 min',3),
(7,'TypeScript with React','Type your props, state, events, and hooks in React projects.','65 min',4),
(7,'Migrating a JS Project to TS','Step-by-step strategy to add TypeScript to an existing codebase.','50 min',5),

-- Course 8: Full Stack Project
(8,'Project Setup & Architecture','Plan the app, set up monorepo, and scaffold React + Express.','45 min',1),
(8,'Database Schema Design','Design the jobs, companies, and applications tables.','50 min',2),
(8,'Building the REST API','CRUD routes for jobs and companies with authentication.','75 min',3),
(8,'Building the React Frontend','Job listing page, detail view, and application form.','80 min',4),
(8,'Authentication & Protected Routes','JWT login, register, and role-based route protection.','70 min',5),
(8,'Deployment to the Cloud','Deploy backend to Railway and frontend to Vercel.','60 min',6),

-- Course 9: Python for Beginners
(9,'Your First Python Program','Install Python, run Hello World, understand the REPL.','35 min',1),
(9,'Variables & Data Types','Strings, numbers, booleans, and type conversion.','45 min',2),
(9,'Control Flow','if/elif/else, for loops, while loops, and break/continue.','50 min',3),
(9,'Functions','Define and call functions, parameters, return values, scope.','55 min',4),
(9,'Lists, Tuples & Dictionaries','Python collections and when to use each.','60 min',5),
(9,'Mini Project: Student Grade Calculator','Build a grading app using everything you have learned.','45 min',6),

-- Course 10: Data Visualization
(10,'Matplotlib Basics','Line charts, bar charts, scatter plots — the foundation.','50 min',1),
(10,'Customizing Charts','Colors, labels, fonts, legends, and figure size.','45 min',2),
(10,'Statistical Charts with Seaborn','Heatmaps, pair plots, violin plots for data exploration.','55 min',3),
(10,'Interactive Charts with Plotly','Build hover-enabled, zoomable charts for dashboards.','60 min',4),
(10,'Capstone: Sales Dashboard','Combine all libraries to build a real analytics dashboard.','70 min',5),

-- Course 11: Figma UI Design
(11,'Getting Started with Figma','Frames, layers, shapes, and the basic Figma workspace.','40 min',1),
(11,'Components & Variants','Create reusable components and manage variants for states.','55 min',2),
(11,'Auto Layout','Build responsive UI elements that adapt to content.','50 min',3),
(11,'Design Systems','Color styles, text styles, and shared libraries.','60 min',4),
(11,'Prototyping & Sharing','Link frames, add transitions, and share prototypes with clients.','45 min',5),

-- Course 12: Docker & Kubernetes
(12,'What is Docker?','Containers vs VMs, images, layers, and the Docker Hub.','45 min',1),
(12,'Writing Dockerfiles','Build your own images for Node.js and Python apps.','60 min',2),
(12,'Docker Compose','Multi-container apps — link a Node.js API with MySQL using Compose.','65 min',3),
(12,'Kubernetes Basics','Pods, services, deployments, and the kubectl CLI.','70 min',4),
(12,'Deploying to Kubernetes','Push to a registry and deploy to a local cluster with minikube.','75 min',5),
(12,'CI/CD Pipeline','Automate Docker builds and K8s deploys with GitHub Actions.','65 min',6);

-- ============================================================
-- 7. SKILL ASSESSMENTS
-- ============================================================
INSERT IGNORE INTO assessments (id, title, description) VALUES
(1,'JavaScript Fundamentals Quiz',   'Test your knowledge of core JavaScript concepts.'),
(2,'React & Frontend Quiz',          'Assess your React, JSX, and modern frontend skills.'),
(3,'Python Basics Quiz',             'Check your Python fundamentals.'),
(4,'Database & SQL Quiz',            'Evaluate your SQL and database design skills.'),
(5,'UI/UX Design Quiz',              'Test your understanding of design principles.'),
(6,'DevOps & Cloud Quiz',            'Assess your DevOps and cloud computing knowledge.');

-- ============================================================
-- 8. ASSESSMENT QUESTIONS  (5 per assessment)
-- ============================================================
INSERT IGNORE INTO assessment_questions
  (assessment_id, question_text, options, correct_answer, question_type)
VALUES

-- Assessment 1: JavaScript
(1,'What does `typeof null` return in JavaScript?',
 '["\"object\"","\"null\"","\"undefined\"","\"boolean\""]', '"object"', 'mcq'),
(1,'Which method creates a shallow copy of an array?',
 '["push()","splice()","slice()","pop()"]', 'slice()', 'mcq'),
(1,'What is the output of `console.log(0.1 + 0.2 === 0.3)`?',
 '["true","false","undefined","NaN"]', 'false', 'mcq'),
(1,'Which keyword declares a block-scoped variable?',
 '["var","let","const","both let and const"]', 'both let and const', 'mcq'),
(1,'What does the `map()` method return?',
 '["It modifies the original array","A new array with transformed elements","The length of the array","undefined"]',
 'A new array with transformed elements', 'mcq'),

-- Assessment 2: React
(2,'Which hook is used to run code after every render?',
 '["useState","useEffect","useMemo","useRef"]', 'useEffect', 'mcq'),
(2,'In React, what must every list item have?',
 '["A class attribute","A unique key prop","An id attribute","A ref"]', 'A unique key prop', 'mcq'),
(2,'What does JSX stand for?',
 '["JavaScript XML","JavaScript Extra","Java Syntax Extension","None of the above"]',
 'JavaScript XML', 'mcq'),
(2,'How do you pass data from a parent to a child component?',
 '["State","Context","Props","Refs"]', 'Props', 'mcq'),
(2,'Which hook allows you to access the DOM directly?',
 '["useState","useEffect","useRef","useCallback"]', 'useRef', 'mcq'),

-- Assessment 3: Python
(3,'What is the correct way to define a function in Python?',
 '["function myFunc():","def myFunc():","define myFunc():","func myFunc():"]',
 'def myFunc():', 'mcq'),
(3,'Which data structure uses key-value pairs in Python?',
 '["List","Tuple","Set","Dictionary"]', 'Dictionary', 'mcq'),
(3,'What does `len([1, 2, 3, 4])` return?',
 '["3","4","5","Error"]', '4', 'mcq'),
(3,'How do you start a comment in Python?',
 '["//","/* */","#","--"]', '#', 'mcq'),
(3,'Which of these is an immutable data type in Python?',
 '["List","Dictionary","Tuple","Set"]', 'Tuple', 'mcq'),

-- Assessment 4: Database & SQL
(4,'Which SQL command retrieves data from a table?',
 '["INSERT","UPDATE","SELECT","DELETE"]', 'SELECT', 'mcq'),
(4,'What does a PRIMARY KEY constraint ensure?',
 '["All values are NULL","All values are unique and not null","Values match a foreign table","Values are indexed only"]',
 'All values are unique and not null', 'mcq'),
(4,'Which JOIN returns only matching rows from both tables?',
 '["LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN"]', 'INNER JOIN', 'mcq'),
(4,'What does normalization aim to reduce?',
 '["Query speed","Data redundancy","Table count","Index size"]', 'Data redundancy', 'mcq'),
(4,'Which clause is used to filter grouped results?',
 '["WHERE","HAVING","FILTER","GROUP"]', 'HAVING', 'mcq'),

-- Assessment 5: UI/UX Design
(5,'What is the first step in the Design Thinking process?',
 '["Prototype","Test","Empathize","Ideate"]', 'Empathize', 'mcq'),
(5,'What does UX stand for?',
 '["User Execution","User Experience","Unified Exchange","Usability Extension"]',
 'User Experience', 'mcq'),
(5,'A wireframe is best described as:',
 '["A high-fidelity prototype","A low-fidelity layout sketch","A finished design file","A user research method"]',
 'A low-fidelity layout sketch', 'mcq'),
(5,'Which color model is used for screens?',
 '["CMYK","RGB","HSB","Pantone"]', 'RGB', 'mcq'),
(5,'What does A/B testing measure?',
 '["Code performance","Server uptime","Which design variant performs better","Font readability"]',
 'Which design variant performs better', 'mcq'),

-- Assessment 6: DevOps & Cloud
(6,'What is a Docker container?',
 '["A virtual machine","A lightweight isolated runtime environment","A cloud server","A build tool"]',
 'A lightweight isolated runtime environment', 'mcq'),
(6,'What does CI/CD stand for?',
 '["Continuous Integration / Continuous Deployment","Code Inspection / Code Delivery","Container Infrastructure / Cloud Deployment","None of the above"]',
 'Continuous Integration / Continuous Deployment', 'mcq'),
(6,'Which command builds a Docker image from a Dockerfile?',
 '["docker run","docker pull","docker build","docker start"]', 'docker build', 'mcq'),
(6,'What is Kubernetes used for?',
 '["Writing code","Container orchestration","Database management","Frontend deployment only"]',
 'Container orchestration', 'mcq'),
(6,'Which AWS service is used for scalable object storage?',
 '["EC2","RDS","S3","Lambda"]', 'S3', 'mcq');

-- ============================================================
-- 9. MENTORSHIP PROGRAMS
-- ============================================================
INSERT IGNORE INTO mentorship_programs
  (company_id, title, description, capacity, is_active)
VALUES
(
  (SELECT id FROM users WHERE email='hr@techcorp.com'),
  'TechCorp Junior Developer Mentorship',
  'A 3-month program pairing students with senior developers at TechCorp. Mentees work on real internal projects, receive weekly 1-on-1 sessions, and get feedback on their code and career planning.',
  10, 1
),
(
  (SELECT id FROM users WHERE email='jobs@digitalnova.com'),
  'Digital Nova Design Mentorship',
  'Get mentored by our lead designers over 8 weeks. You will redesign a real product feature, present to stakeholders, and build a portfolio piece you can show employers.',
  6, 1
),
(
  (SELECT id FROM users WHERE email='recruit@futuresoft.com'),
  'FutureSoft FinTech Career Track',
  'A 4-month structured mentorship for students entering FinTech. Covers financial systems, secure coding, API design, and career guidance from industry professionals.',
  8, 1
),
(
  (SELECT id FROM users WHERE email='team@cloudbuild.io'),
  'CloudBuild DevOps Bootcamp Mentorship',
  'Hands-on DevOps mentorship — set up real CI/CD pipelines, work with Docker and Kubernetes, and get certified guidance from our senior engineers.',
  5, 1
),
(
  (SELECT id FROM users WHERE email='careers@databridge.ai'),
  'DataBridge AI / ML Mentorship',
  'Work alongside our data scientists and ML engineers over 10 weeks. Build a complete ML project, from data collection to model deployment, with expert guidance throughout.',
  8, 1
),
(
  (SELECT id FROM users WHERE email='hello@pixelstudio.design'),
  'Pixel Studio Creative Mentorship',
  'A 6-week intensive mentorship for aspiring designers. You will rebrand a real client, present design decisions, and leave with a stunning new portfolio piece.',
  4, 1
);

-- ============================================================
-- 10. NOTIFICATIONS (welcome messages for each student)
-- ============================================================
INSERT IGNORE INTO notifications (user_id, title, message, type, is_read) VALUES
(
  (SELECT id FROM users WHERE email='sara.ali@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
),
(
  (SELECT id FROM users WHERE email='omar.hassan@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
),
(
  (SELECT id FROM users WHERE email='lena.khoury@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
),
(
  (SELECT id FROM users WHERE email='karim.nassar@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
),
(
  (SELECT id FROM users WHERE email='maya.saleh@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
),
(
  (SELECT id FROM users WHERE email='jad.rami@student.edu'),
  '👋 Welcome to StudentBridge!',
  'Your account is ready. Complete your profile to start getting matched with jobs.',
  'success', 0
);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- DONE! Summary of what was added:
--   12 users  (6 students + 6 companies)
--    6 student profiles
--    6 company profiles
--   21 jobs   (full-time, part-time, internships across all companies)
--    6 new courses  (IDs 7–12)
--   48 new lessons  (fills courses 4–6 + all of 7–12)
--    6 assessments  (with 5 questions each = 30 questions total)
--    6 mentorship programs
--    6 welcome notifications
-- ============================================================
