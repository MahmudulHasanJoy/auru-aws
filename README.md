# Aura
- `frontend/` Next.js (Tailwind). Calls `/api`, which Next.js forwards to the API.
- `backend/` Express + Prisma + PostgreSQL. Documents are encrypted with AES-256-GCM before storage.

Mock rules: OTP 1234, password 1234 for all roles, face verification shows "Verified".
Logins: admin (Admin tab), BRC / NID / EPP / DL (Authority tab), phone number (User tab).

## Run locally
    # 1. PostgreSQL running locally, then:
    cd backend && cp .env.example .env     # set DOC_KEY: openssl rand -hex 32
    npm install && npx prisma db push && npm run seed && npm run dev    # http://localhost:4000
    # 2. In another terminal:
    cd frontend && npm install && npm run dev                           # http://localhost:3000

## Deploy
See DEPLOY.md (Docker Compose on AWS EC2).
