# MindBot Full-Stack Deployment (Free Tier)

This project now has:
- Frontend (Vite + React) in root folder
- Backend (Express + Postgres + OpenRouter proxy) in `backend/`

## 1) Local Setup

### Frontend
1. Copy `.env.example` to `.env`
2. Set:
   - `VITE_API_BASE_URL=http://localhost:8080/api/v1`
3. Run:
   - `npm install`
   - `npm run dev`

### Backend
1. Copy `backend/.env.example` to `backend/.env`
2. Fill:
   - `DATABASE_URL`
   - `OPENROUTER_API_KEY`
   - `FRONTEND_ORIGIN=http://localhost:5173`
3. Run:
   - `npm run backend:install`
   - `npm run backend:dev`

Backend health check:
- `GET http://localhost:8080/health`

## 2) Free Cloud Deployment (Recommended)

### A) Database (Supabase)
1. Create a free Supabase project.
2. Copy its Postgres connection string.
3. Use that as `DATABASE_URL` in backend deployment.

### B) Backend (Render Free Web Service)
1. Connect GitHub repo to Render.
2. Deploy using `render.yaml` or manual setup:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm run start`
3. Set env vars:
   - `NODE_ENV=production`
   - `DATABASE_URL=<supabase postgres url>`
   - `OPENROUTER_API_KEY=<your key>`
   - `OPENROUTER_BASE_URL=https://openrouter.ai/api/v1`
   - `OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct`
   - `FRONTEND_ORIGIN=<your vercel domain>`

### C) Frontend (Vercel)
1. Import repo to Vercel.
2. Set frontend env var:
   - `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api/v1`
3. Deploy.

## 3) Implemented Backend APIs

- `GET /health`
- `POST /api/v1/chat/message`
  - body: `{ sessionId?, moodLabel?, message }`
  - returns: `{ sessionId, reply, suggestions, reflection }`
- `GET /api/v1/chat/sessions/:sessionId/messages`
- `GET /api/v1/chat/sessions/:sessionId/reflection/latest`

## 4) Why this is deployment-friendly

- API keys are server-side only.
- DB schema auto-initializes on backend startup.
- Frontend needs only one env var (`VITE_API_BASE_URL`).
- Works on free tiers: Vercel + Render + Supabase.
