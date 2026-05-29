# 🔥 Drak — The Daily Habit Tracker

A beautiful, full-stack habit tracker built with the PERN stack (PostgreSQL · Express · React · Node.js) and Prisma ORM.

---

## ✨ Features

- **Day / Week / Month views** — Check off habits in any time-frame you prefer
- **Streak tracking** — Live streak counters update as you complete habits
- **Activity timeline** — Chronological log of every completion with optional notes
- **Rich analytics** — Heatmap, category pie chart, weekly bar chart, per-habit completion rings
- **16+ Habit templates** — Meditation, exercise, hydration, reading, journalling, and more
- **Fully customisable habits** — 50+ icons, 17 colour options, frequency, and category
- **Beautiful landing page** — Animated hero, feature cards, testimonials, and CTA
- **Authentication** — JWT-based register/login with demo account
- **Responsive** — Desktop sidebar + mobile bottom nav

---

## 🛠 Tech Stack

| Layer    | Technology               |
|----------|--------------------------|
| Frontend | React 18, Vite, TailwindCSS, Framer Motion, Recharts |
| Backend  | Node.js, Express         |
| Database | PostgreSQL                |
| ORM      | Prisma                   |
| State    | Zustand                  |
| Auth     | JWT + bcryptjs           |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ running locally (or a hosted instance)

### 1. Install all dependencies

```bash
npm run install:all
```

### 2. Configure the database

Edit `server/.env` and set your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/drak_habits?schema=public"
JWT_SECRET="change-this-to-a-long-random-string"
PORT=5000
CLIENT_URL=http://localhost:5173
```

Create the database in psql:

```sql
CREATE DATABASE drak_habits;
```

### 3. Run migrations and seed

```bash
npm run db:migrate   # creates tables
npm run db:seed      # adds 16 templates + demo user
```

### 4. Start both servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

---

## 👤 Demo Account

| Field    | Value             |
|----------|-------------------|
| Email    | `demo@drak.app`   |
| Password | `demo1234`        |

The demo account is pre-loaded with 5 habits and 30 days of random completion history.

---

## 📁 Project Structure

```
Drak-The-Daily-Habit-Tracker/
├── client/                    # React frontend (Vite + TailwindCSS)
│   └── src/
│       ├── components/
│       │   ├── habits/        # HabitCard, HabitForm, HabitCalendar
│       │   ├── layout/        # Sidebar, TopBar, MobileNav, AppLayout
│       │   └── ui/            # Modal, ProgressRing, ColorPicker, IconPicker
│       ├── pages/             # Landing, Login, Register, Dashboard,
│       │                      #  Habits, Timeline, Analytics, Settings
│       ├── services/api.js    # Axios API client
│       ├── store/             # Zustand: authStore, habitStore
│       └── utils/             # constants, dates
├── server/                    # Express API
│   ├── prisma/
│   │   ├── schema.prisma      # DB schema (User, Habit, HabitCompletion, HabitTemplate)
│   │   └── seed.js            # Template + demo data seeder
│   └── src/
│       ├── controllers/       # auth, habits, completions, templates, stats
│       ├── middleware/        # auth (JWT), error handler
│       └── routes/            # auth, habits, completions, templates, stats
└── package.json               # Root scripts (dev, install:all, db:*)
```

---

## 📡 API Reference

| Method | Path                               | Auth | Description             |
|--------|------------------------------------|------|-------------------------|
| POST   | `/api/auth/register`               | No   | Register                |
| POST   | `/api/auth/login`                  | No   | Login                   |
| GET    | `/api/auth/me`                     | Yes  | Current user            |
| GET    | `/api/habits`                      | Yes  | List habits             |
| POST   | `/api/habits`                      | Yes  | Create habit            |
| PUT    | `/api/habits/:id`                  | Yes  | Update habit            |
| DELETE | `/api/habits/:id`                  | Yes  | Delete habit            |
| POST   | `/api/completions/toggle/:habitId` | Yes  | Toggle completion       |
| GET    | `/api/completions`                 | Yes  | List completions        |
| GET    | `/api/templates`                   | Yes  | List templates          |
| POST   | `/api/templates/:id/use`           | Yes  | Create from template    |
| GET    | `/api/stats/overview`              | Yes  | Overall stats           |
| GET    | `/api/stats/heatmap`               | Yes  | Year activity heatmap   |
| GET    | `/api/stats/weekly`                | Yes  | 7-day chart data        |
| GET    | `/api/stats/categories`            | Yes  | Category breakdown      |

---

## 📜 Available Scripts

| Script               | Description                           |
|----------------------|---------------------------------------|
| `npm run dev`        | Start client + server concurrently    |
| `npm run install:all`| Install root + server + client deps   |
| `npm run db:migrate` | Run Prisma migrations                 |
| `npm run db:seed`    | Seed templates + demo user            |
| `npm run db:studio`  | Open Prisma Studio (DB GUI)           |
| `npm run build`      | Build React client for production     |
