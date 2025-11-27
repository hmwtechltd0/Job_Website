# Job Platform (Remote jobs)

Minimal full-stack job platform scaffold with:
- React + TypeScript frontend (Vite)
- Node.js + Express + TypeScript backend
- PostgreSQL schema
- Stripe integration hooks (checkout + webhook stub)
- Real-time notifications via Socket.IO
- Admin dashboard endpoints (protected)

This repo contains a starter scaffold. See each service's README and `package.json` for run commands.

Quick start (development):

Backend:
```powershell
cd backend; npm install; cp .env.example .env; # edit .env then
npm run dev
```

Frontend:
```powershell
cd frontend; npm install; npm run dev
```

Database:
- Create a PostgreSQL database and run `backend/db/schema.sql` to create tables.

Deploy:
- Render supports Node services; create two services (web/static) or use Docker.

Notes:
- This is a scaffold. Fill in Stripe secret keys, database URL, and adjust CORS and security for production.
