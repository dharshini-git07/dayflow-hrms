# Dayflow — Intelligent HR Operations Platform

Dayflow is a modern, full-stack Intelligent HR Operations Platform built to streamline employee management, attendance tracking, leave applications, payroll, anomaly detection, and AI-powered HR assistance.

---

## Architecture Summary

* **Frontend**: React, Vite, Tailwind CSS, React Router, Recharts
* **Backend**: Node.js, Express, REST APIs, JWT authentication, Role-based access control (RBAC)
* **Database & ORM**: PostgreSQL, Prisma ORM
* **Core Entities**: `users`, `employees`, `attendance`, `leave_requests`, `payroll`, `documents`, `activity_logs`, `notifications`, `attendance_alerts`

---

## Local Setup & Run Commands

### Prerequisites
* **Node.js**: v18+ 
* **npm**: v9+
* **PostgreSQL**: Local or remote instance

### 1. Backend Setup (`server/`)

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Generate Prisma Client (after schema configuration)
npx prisma generate

# Run in development mode
npm run dev
```

The backend server runs on `http://localhost:5000` by default. You can test health via `GET http://localhost:5000/api/health`.

---

### 2. Frontend Setup (`client/`)

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Run in development mode
npm run dev
```

The frontend application runs on `http://localhost:5173` by default.
