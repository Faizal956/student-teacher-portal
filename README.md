# Sparsh Setu — Student–Teacher Management Portal

A complete, responsive Student–Teacher Management Portal built for **Sparsh Setu Educational NGO**, connecting **Students**, **Teachers**, and **Administrators** in a unified digital learning platform backed by browser `localStorage`.

## Technology Stack

- **Frontend:** React.js (Vite, JavaScript)
- **Routing:** React Router v7
- **Styling:** Tailwind CSS (Navy Blue & Teal design system)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Persistence:** Browser `localStorage` (`src/services/storageDb.js`) with cross-tab synchronization and JSON export/import backup
- **Hosting:** Vercel (`vercel.json` SPA rewrites)

## Features by Role

- **Admin:** Full management of Students, Teachers (including pending teacher approvals), Classes & Subjects, Attendance overview, Assignments & Submissions monitoring, Study Materials, Announcements, Timetable, Platform Settings, JSON Backup/Restore, and Sample Dataset loader.
- **Teacher:** Dedicated dashboard, Student management, Attendance marking (Present / Late / Absent), Assignment creation & deadline tracking, Submission grading with marks & feedback, Study material uploads, Announcements, and Timetable management.
- **Student:** Personalized dashboard with attendance rate, enrolled subjects, academic progress chart, pending/completed assignments, online assignment submission, study material downloads, announcements, weekly timetable, and personal profile.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Default Initial Admin Credentials

On first launch, the portal initializes a clean database with only the default Administrator account (preserving empty states until records are added or sample data is loaded):

- **Role:** Admin
- **Email:** `admin@sparshsetu.org`
- **Password:** `Admin@123`

> **Tip:** After signing in as Admin, you can click **Load Sample NGO Data** on the Admin Dashboard (or in **Settings**) to populate realistic sample classes, teachers, students, attendance, assignments, and timetable slots for quick exploration.

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project into Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` is included for clean client-side routing across all pages.
