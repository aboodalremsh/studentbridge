# StudentBridge v2.0 — Clean Submission Version

A full-stack graduation project: a career platform connecting university students with companies.

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Node.js + Express.js (REST API)     |
| Frontend  | React 18                            |
| Database  | MySQL 8 (`studentbridge2`)          |
| Auth      | JWT + bcryptjs                      |
| Real-time | Socket.io v4                        |
| AI        | GROQ API (llama-3.1-8b-instant)     |
| Email     | SendGrid                            |

## Quick Start

### 1. Database
```bash
mysql -u root -p < schema.sql
```

### 2. Backend
```bash
cd backend
npm install
node server.js
```
Runs at: http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Runs at: http://localhost:3000

## Demo Accounts (password: `password` for all)

| Role    | Email                     |
|---------|---------------------------|
| Admin   | admin@studentbridge.com   |
| Student | sara.ali@student.edu      |
| Company | hr@techcorp.com           |

## Features

- Smart job matching with skill-based % scores
- Learning Hub with courses, lessons, and certificates
- GROQ AI chatbot, CV analyzer, and career advisor
- Mentorship programs (company creates, student applies)
- Points & badges gamification
- Real-time Socket.io chat
- Password reset via SendGrid email
- Admin dashboard for full platform management

---

## About This Version (Commented Learning Version)

This version has professional educational comments added to every important file:

- **Backend:** server.js, all controllers, middleware, config, routes, utilities
- **Frontend:** App.js, AuthContext.js, services/index.js, all 40+ page components, socket.js

Comments explain:
- What each function/component does
- Parameters and return values
- Database operations and SQL logic
- Authentication and security concepts
- API integration patterns
- React state management patterns
