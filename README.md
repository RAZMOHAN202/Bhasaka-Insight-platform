# AEM Insight Platform

A production-ready full-stack platform to crawl, analyze, and gain insights from Adobe Experience Manager (AEM) properties.

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Node.js 18+, Express 4, Mongoose  |
| Frontend  | React 19, Vite 6, Tailwind CSS 3  |
| Database  | MongoDB                           |
| Auth      | Firebase (Phase 2)                |
| Crawler   | Playwright (Phase 3)              |

---

## Folder Structure

```
aem-insight-platform/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app (middleware, routes)
│   │   ├── server.js           # Entry point, graceful shutdown
│   │   ├── config/
│   │   │   └── db.js           # MongoDB connection
│   │   ├── controllers/
│   │   │   └── health.controller.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js # ApiError class + asyncHandler
│   │   ├── models/
│   │   │   └── page.model.js
│   │   ├── routes/
│   │   │   └── health.routes.js
│   │   └── services/
│   │       └── base.service.js # Generic CRUD service
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   └── ui/
│   │   │       └── StatCard.jsx
│   │   ├── hooks/
│   │   │   └── useApi.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Placeholders.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios instance + interceptors
│   │   ├── styles/
│   │   │   └── globals.css     # CSS variables + design system
│   │   ├── App.jsx             # Router setup
│   │   └── main.jsx            # React entry
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js ≥ 18
- MongoDB running locally on port `27017` (or use MongoDB Atlas)

---

### 1. Backend

```bash
cd backend

# Copy environment file
cp .env.example .env
# Edit .env — set MONGO_URI if needed

# Install dependencies
npm install

# Start dev server (with hot reload)
npm run dev

# OR start without nodemon
npm start
```

Backend runs on: **http://localhost:5000**

---

### 2. Frontend

```bash
cd frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## Verify Setup

### Backend health check:

```bash
# Basic health
curl http://localhost:5000/api/health

# Detailed health (shows DB status, memory, uptime)
curl http://localhost:5000/api/health/detailed
```

Expected response:
```json
{
  "success": true,
  "message": "AEM Insight Platform API is running",
  "timestamp": "2026-04-30T...",
  "environment": "development"
}
```

### Frontend:

Open **http://localhost:5173** in your browser. You should see:
- Navbar with logo and navigation links
- Collapsible sidebar (mobile-responsive)
- Dashboard with stat cards
- Green "API Online" badge when backend is running

---

## API Endpoints

| Method | Endpoint              | Description                      |
|--------|-----------------------|----------------------------------|
| GET    | `/api/health`         | Basic health check               |
| GET    | `/api/health/detailed`| Detailed health (DB, memory, CPU)|

---

## Design System

CSS variables defined in `frontend/src/styles/globals.css`:

| Variable         | Value                                                   |
|------------------|---------------------------------------------------------|
| `--grad`         | `linear-gradient(135deg, #F59E0B 0%, #EC4899 55%, #BE185D 100%)` |
| `--bg`           | `#FAFAFA`                                               |
| `--bg-white`     | `#FFFFFF`                                               |
| `--text-primary` | `#0A0A0F`                                               |
| `--text-secondary`| `#52525B`                                              |
| `--border`       | `rgba(10,10,15,0.08)`                                   |
| `--shadow-md`    | `0 4px 24px rgba(0,0,0,0.08)`                           |

---

## Roadmap

| Phase | Feature                          | Status      |
|-------|----------------------------------|-------------|
| 1     | Backend + Frontend scaffold      | ✅ Complete |
| 2     | Firebase Authentication          | 🔜 Planned  |
| 2     | Pages CRUD API                   | 🔜 Planned  |
| 3     | Playwright crawler               | 🔜 Planned  |
| 3     | AEM component analysis           | 🔜 Planned  |
| 4     | Reports & analytics              | 🔜 Planned  |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Default                                           | Description             |
|----------------|---------------------------------------------------|-------------------------|
| `NODE_ENV`     | `development`                                     | Environment             |
| `PORT`         | `5000`                                            | Server port             |
| `MONGO_URI`    | `mongodb://localhost:27017/aem-insight-platform`  | MongoDB connection URI  |
| `CORS_ORIGIN`  | `http://localhost:5173`                           | Allowed CORS origin     |

### Frontend (`frontend/.env`)

| Variable       | Default                       | Description            |
|----------------|-------------------------------|------------------------|
| `VITE_API_URL` | `http://localhost:5000/api`   | Backend API base URL   |
| `VITE_APP_NAME`| `AEM Insight Platform`        | App display name       |
