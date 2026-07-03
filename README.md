# Exam Portal

A React + Express exam portal for taking mock exams with login, registration, exam instructions, timed questions, review flags, attempt tracking, and dashboard summary.

## Features

- User registration and login
- Exam dashboard with available exams
- Exam instructions and start flow
- Timed exam questions
- Mark-for-review and attempt tracking
- Submission confirmation and final summary
- Last attempt score display on the dashboard
- Logout option

## Tech Stack

- Frontend: React, Vite, React Router
- Backend: Express.js
- Database: PostgreSQL
- Authentication: simple email/password login using PostgreSQL

## Project Structure

- `src/` — frontend React application
- `src/pages/` — login, register, dashboard, instruction, question, final pages
- `backend/` — Express API and PostgreSQL integration

## Prerequisites

- Node.js 18+
- PostgreSQL running locally
- A database named `exam`

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm start
   ```
4. Start the frontend dev server:
   ```bash
   npm run dev
   ```
5. Open the app in your browser

## Environment Variables

If you want to use SMTP-based email notifications later, set:

```bash
SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
``
## Scripts

- `npm run dev` — start the Vite frontend
- `npm run build` — build the frontend for production
- `npm start` — start the backend server

## Notes

This project is intended as a learning/demo exam portal and can be extended with features such as admin panels, question management, and role-based access.
