# SOC Audit Log Dashboard

A production-ready **Security Audit Log Dashboard** built on the MERN stack (MongoDB, Express, React, Node.js). Designed for security engineers to upload, search, filter, investigate, and manage system audit logs at enterprise scale (10,000+ records), with **all filtering, searching, sorting, and pagination performed server-side.**

![Status](https://img.shields.io/badge/status-production--ready-3b76f6) ![Stack](https://img.shields.io/badge/stack-MERN-informational) ![License](https://img.shields.io/badge/license-MIT-green)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Deployment Guide](#deployment-guide)
- [Technical Decisions](#technical-decisions)
- [Performance Optimizations](#performance-optimizations)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [License](#license)

---

## Project Overview

The SOC Audit Log Dashboard gives security teams a single pane of glass over system audit activity:

- **Bulk ingestion** of audit logs via CSV, JSON file, or pasted JSON (10,000+ records per request)
- **Server-side search, filtering, sorting, and pagination** — the client never fetches the full dataset
- **Real-time statistics** (total, by severity, by status, recent activity) via a single MongoDB aggregation
- **Investigation tooling** — a slide-in details drawer with a raw JSON viewer and one-click copy
- **Enterprise-grade security** — Helmet, rate limiting, NoSQL-injection and XSS sanitization, strict input validation

## Architecture

```
┌─────────────┐      HTTPS/JSON       ┌──────────────┐      Mongoose       ┌──────────────┐
│   React SPA │ ────────────────────▶ │  Express API │ ──────────────────▶ │  MongoDB     │
│ (Vite+Tail) │ ◀──────────────────── │  (MVC + svc) │ ◀────────────────── │  Atlas       │
└─────────────┘                       └──────────────┘                     └──────────────┘
   Vercel                                  Render                            Atlas Cloud
```

**Backend** follows an MVC + service-layer pattern:

- **Routes** — declare endpoints and validation chains (express-validator)
- **Controllers** — thin HTTP layer; delegates to services, shapes responses
- **Services** — business logic: query building, aggregation pipelines, bulk-insert validation
- **Models** — Mongoose schema with compound + text indexes
- **Middleware** — centralized error handling, file upload (multer, in-memory), request validation

**Frontend** is a component-driven SPA:

- **Context** (`LogFilterContext`) holds the single source of truth for filters/pagination, avoiding prop-drilling
- **Services** (`api.js`) centralizes all HTTP calls and error normalization
- **Hooks** (`useDebounce`, `useCountUp`) encapsulate reusable stateful logic
- Server state (logs, stats) is fetched per-page via `useEffect` + the context's filter object as a dependency — no client-side filtering of the dataset

## Folder Structure

```
audit-log-dashboard/
├── client/                      # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, LogTable, FilterPanel, UploadModal, etc.
│   │   ├── pages/                # Dashboard, UploadLogs, LogDetails, Settings, NotFound
│   │   ├── services/api.js       # Axios instance + endpoint wrappers
│   │   ├── hooks/                 # useDebounce, useCountUp
│   │   ├── context/               # LogFilterContext (global filter/pagination state)
│   │   ├── utils/format.js        # Date formatting, badge style maps
│   │   ├── App.jsx / main.jsx
│   ├── vercel.json
│   └── package.json
├── server/                       # Node.js + Express + MongoDB backend
│   ├── config/db.js
│   ├── controllers/logController.js
│   ├── middleware/               # errorHandler, upload, validate
│   ├── models/Log.js
│   ├── routes/logRoutes.js
│   ├── services/logService.js    # query building, aggregation, bulk insert
│   ├── utils/                    # ApiError, asyncHandler, parseUpload
│   ├── scripts/seed.js           # generates sample data for local testing
│   ├── server.js
│   └── package.json
├── render.yaml                   # Render deployment blueprint
└── README.md
```

## Installation

### Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB for development)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd audit-log-dashboard

# Backend
cd server
npm install
cp .env.example .env   # then fill in MONGO_URI, CLIENT_ORIGIN

# Frontend
cd ../client
npm install
cp .env.example .env   # set VITE_API_BASE_URL
```

### 2. Run in development

```bash
# Terminal 1 — backend
cd server
npm run dev        # nodemon, http://localhost:5000

# Terminal 2 — frontend
cd client
npm run dev         # vite, http://localhost:5173
```

### 3. (Optional) Seed sample data

```bash
cd server
node scripts/seed.js 10000   # generates 10,000 realistic sample logs
```

## Environment Variables

### `server/.env`

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` / `production` |
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster/db` |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins | `http://localhost:5173,https://app.vercel.app` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window | `900000` |
| `RATE_LIMIT_MAX` | Max requests per window per IP | `300` |
| `MAX_UPLOAD_MB` | Max upload file size | `15` |

### `client/.env`

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |

## API Documentation

Base URL: `/api`

### Bulk Upload

```
POST /api/logs/upload
```

- `multipart/form-data` with a `file` field (`.csv` or `.json`), **or**
- `application/json` body: `{ "records": [ { ... }, ... ] }`

Response:
```json
{ "success": true, "inserted": 9985, "rejected": 15, "total": 10000, "rejectedDetails": [...] }
```

### Get Logs (server-side filtering/search/sort/pagination)

```
GET /api/logs?page=1&limit=20&search=priya&severity=HIGH&status=Unresolved&sort=timestamp&order=desc
```

Query params: `page`, `limit`, `search`, `severity`, `status`, `role`, `action`, `resourceType`, `region`, `startDate`, `endDate`, `sort`, `order`

### Get Log Details

```
GET /api/logs/:id
```

### Delete a Log

```
DELETE /api/logs/:id
```

### Delete All Logs

```
DELETE /api/logs
```

### Dashboard Statistics

```
GET /api/logs/stats
```

Returns total, critical, high, medium, low, resolved, unresolved counts, plus recent activity — computed via a single `$facet` aggregation.

### Health Check

```
GET /api/health
```

## Screenshots

> _Add screenshots of the Dashboard, Upload flow, and Log Details drawer here before publishing._

## Deployment Guide

### Backend → Render

1. Push this repo to GitHub.
2. In Render, create a new **Web Service**, connect the repo, set **Root Directory** to `server`.
3. Build command: `npm install` · Start command: `npm start`
4. Add environment variables from the table above (`MONGO_URI`, `CLIENT_ORIGIN`, etc.)
5. Alternatively, use the included `render.yaml` blueprint (Render → New → Blueprint).

### Database → MongoDB Atlas

1. Create a free/shared cluster.
2. Create a database user and allow network access (`0.0.0.0/0` for Render, or Render's static IPs).
3. Copy the connection string into `MONGO_URI`.

### Frontend → Vercel

1. Import the repo in Vercel, set **Root Directory** to `client`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Set `VITE_API_BASE_URL` to your deployed Render API URL (e.g. `https://your-api.onrender.com/api`).
4. `vercel.json` is included for SPA route rewrites.

No localhost URLs are hardcoded anywhere — everything is driven by environment variables.

## Technical Decisions

- **Server-side everything**: filtering, search, sort, and pagination all happen in MongoDB via query/aggregation, not in React — this is what makes the dashboard viable at 10,000+ (and beyond) records.
- **`insertMany` with `ordered: false`**: bulk upload validates every record with Mongoose's `validateSync()` before insertion, splits valid/invalid records, and inserts only valid ones so a handful of bad rows never aborts the whole batch.
- **Memory storage for uploads (multer)**: avoids writing files to disk, keeping the API stateless and safe to run on ephemeral hosts like Render's free tier.
- **`$facet` aggregation for stats**: computes total/severity/status/recent-activity counts in a single database round-trip instead of 5+ separate queries.
- **Context over Redux**: filter/pagination state is simple and localized enough that React Context avoids unnecessary dependency weight.

## Performance Optimizations

- MongoDB indexes on `actor`, `action`, `severity`, `status`, `timestamp`, `resourceType`, plus a compound `{severity, status, timestamp}` index and a weighted text index for global search.
- `.lean()` on all read queries to skip Mongoose document hydration overhead.
- `Promise.all` to run `find()` and `countDocuments()` in parallel for each paginated request.
- Debounced search (500ms) to avoid firing a request on every keystroke.
- Response compression (`compression` middleware) and Helmet security headers with negligible overhead.
- Animated counters and table rows use lightweight CSS/JS animation (Framer Motion) rather than re-rendering the full table on every tick.

## Security

- **Helmet** for secure HTTP headers
- **express-rate-limit** to throttle abusive clients
- **express-mongo-sanitize** to strip `$`/`.` operators from user input (NoSQL injection prevention)
- **xss-clean** to sanitize request data against XSS payloads
- **express-validator** for strict input validation on all query params and route params
- **CORS** allow-list driven entirely by `CLIENT_ORIGIN` env var — no wildcard origins in production
- File upload restricted to `.csv`/`.json`, with a configurable max size (`MAX_UPLOAD_MB`)

## Future Improvements

- Role-based authentication (JWT) and audit-of-the-auditors (who viewed/deleted what)
- WebSocket-based live log streaming for real-time SOC monitoring
- Virtualized table rendering (`react-window`) for extremely large single-page limits
- Saved filter presets and shareable filtered views (URL query-string sync)
- CSV/JSON export of the full filtered result set (not just the current page) via a background export job
- Multi-tenant support with per-organization log isolation

## License

MIT License. Free to use, modify, and distribute.
