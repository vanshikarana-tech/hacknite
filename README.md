# AI Accessibility Checker

An AI-powered web accessibility auditing tool that scans URLs, GitHub repositories, and code snippets for WCAG 2.1 violations using GPT-4o. It provides detailed issue reports, AI-generated fix suggestions, an interactive chat assistant, and PDF/CSV export.

---

## Features

- **Multi-target scanning** — audit live URLs (via headless browser), GitHub repos, or pasted code
- **AI-powered analysis** — GPT-4o identifies WCAG 2.1 A/AA violations and explains them in plain language
- **Fix suggestions** — one-click AI-generated code fixes with before/after diff viewer
- **Accessibility score** — weighted score across the four WCAG principles (Perceivable, Operable, Understandable, Robust)
- **Chat assistant** — ask follow-up questions about any issue or scan result
- **Export** — download reports as PDF or CSV
- **Scan history** — authenticated users can view past scans
- **Mock mode** — works fully without an OpenAI API key for development

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, NextAuth.js |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 + Prisma ORM |
| AI | OpenAI GPT-4o |
| Browser automation | Playwright |
| Containerisation | Docker + Docker Compose |

---

## Prerequisites

- **Docker & Docker Compose** (recommended) — or
- **Node.js 20+** and **PostgreSQL 16** (manual setup)

---

## Quick Start with Docker

```bash
git clone https://github.com/your-org/hacknite.git
cd hacknite
docker-compose up --build
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

> The Docker setup uses `MOCK_MODE=true` by default, so no OpenAI key is needed to try it out.

---

## Manual Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env          # then edit .env as needed
npx prisma migrate dev --name init
npm run dev
```

The API server starts on **http://localhost:4000**.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local    # then edit .env.local as needed
npm run dev
```

The Next.js dev server starts on **http://localhost:3000**.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-4o analysis | required (or use mock mode) |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/accessibility_checker` |
| `JWT_SECRET` | Secret for signing JWTs (min 32 chars) | change before deploying |
| `GITHUB_TOKEN` | GitHub personal access token for repo scanning | optional |
| `MOCK_MODE` | Set to `true` to skip real AI calls and return mock data | `false` |
| `PORT` | Port the API server listens on | `4000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed CORS origins | `http://localhost:3000` |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXTAUTH_SECRET` | Secret for NextAuth.js session encryption |
| `NEXTAUTH_URL` | Canonical URL of the Next.js app |
| `NEXT_PUBLIC_API_URL` | URL of the backend API |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials (optional) |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth credentials (optional) |

---

## Mock Mode

Set `MOCK_MODE=true` in `backend/.env` to run without a real OpenAI API key. The backend returns realistic mock scan results so you can develop and test the full UI flow without incurring API costs.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Register with email/password |
| `POST` | `/api/auth/login` | Login, returns JWT |
| `POST` | `/api/scan` | Start a new accessibility scan |
| `GET` | `/api/scan/:id` | Get scan result by ID |
| `GET` | `/api/history` | List scan history for authenticated user |
| `POST` | `/api/fix` | Get AI-generated fix for an issue |
| `POST` | `/api/chat` | Send a message to the AI chat assistant |
| `GET` | `/api/export/:scanId/pdf` | Export scan report as PDF |
| `GET` | `/api/export/:scanId/csv` | Export issues as CSV |

---

## Deployment

### Frontend — Vercel

1. Import the repository on [vercel.com](https://vercel.com)
2. Set the root directory to `frontend`
3. Add environment variables (`NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_API_URL`, OAuth credentials)
4. Deploy

### Backend — Any Node.js host (Railway, Render, Fly.io, etc.)

1. Set `NODE_ENV=production` and all required environment variables
2. Run `npx prisma migrate deploy` before starting the server
3. Start with `npm start` (or `node dist/index.js` after `npm run build`)

---

## License

MIT
