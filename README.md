# College ERP — MERN Stack

A full-stack College ERP starter with JWT authentication, role-aware dashboard, student/faculty/course/attendance/fee management, and MongoDB persistence.

## Requirements
- Node.js 18+
- MongoDB local service or MongoDB Atlas connection string
- npm

## 1. Configure backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI`, `JWT_SECRET`, and optionally `PORT` in `.env`.

## 2. Seed demo data
In another terminal:
```bash
cd backend
npm run seed
```
Demo admin: `admin@college.edu` / `Admin@123`

## 3. Start frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown (usually http://localhost:5173).

## Included
- Login with bcrypt password hashing and JWT
- Protected frontend routes and role-aware navigation
- Dashboard summary
- CRUD for students, faculty, courses, attendance and fee records
- Search on management pages
- Express validation, centralized error handling and MongoDB models
- Responsive dashboard UI

## API
Base URL: `http://localhost:5000/api`
- `POST /auth/login`
- `GET /auth/me`
- `GET /dashboard`
- `GET|POST /students`, `GET|PUT|DELETE /students/:id`
- `GET|POST /faculty`, `GET|PUT|DELETE /faculty/:id`
- `GET|POST /courses`, `GET|PUT|DELETE /courses/:id`
- `GET|POST /attendance`, `GET|PUT|DELETE /attendance/:id`
- `GET|POST /fees`, `GET|PUT|DELETE /fees/:id`

All routes except login require `Authorization: Bearer <token>`.

## Notes
This is a practical educational starter, not a production-ready campus platform. Before deployment add HTTPS, refresh-token rotation, audit logs, backups, rate limiting, email/SMS integrations, fine-grained permissions, and institution-specific workflows. Configure CORS for your deployed frontend.
