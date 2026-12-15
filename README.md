# Aura

Official documents, delivered online — a full-stack document management platform connecting citizens with public issuing authorities.

> **Inspiration:** Aura was remade from the **AURU** reference project. This repository is a clean re-implementation with a professional repository structure, ready for Docker Compose deployment on AWS EC2.

---

## What Aura Does

Aura lets citizens request official public documents (birth certificates, national IDs, e-passports, driving licenses), tracks each request through review and approval, and lets citizens download the issued document once an authority approves it. Government administrators manage the document-type registry and the issuing authorities.

All stored documents are encrypted at rest with **AES-256-GCM** before being written to the database.

### Three portals

| Role | What they do |
|------|-------------|
| **Citizen** | Sign up (phone + OTP + face check), request a document, track its status, download it when approved. |
| **Authority** | An issuing office (e.g. BRTA, National ID Wing). Sees only the requests for the document type it issues, reviews them, and uploads the approved document file. |
| **Government (Admin)** | Creates and manages document types and authorities, and oversees the full registry. |

---

## Features

- Role-based access: Citizen / Authority / Government
- JWT authentication with session persisted in `sessionStorage`
- Document request lifecycle: PENDING → APPROVED
- Encrypted document storage (AES-256-GCM), decrypted on download
- Document-type and authority management (admin only)
- Responsive dark-themed Next.js frontend with Tailwind CSS
- Docker Compose deployment on AWS EC2 (frontend exposed on port 80; API and database are **not** exposed publicly)
- Mock verification for demos: OTP `1234`, password `1234`, face check shows "Verified"

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS 4, lucide-react |
| Backend | Express.js, Prisma ORM, PostgreSQL |
| Cryptography | Node.js `crypto` — AES-256-GCM |
| Auth | JSON Web Tokens (JWT) |
| DevOps | Docker, Docker Compose, AWS EC2 |

---

## Project Structure

```
auru-aws/
├── README.md                      # This file
├── DEPLOY.md                      # AWS EC2 deployment instructions
├── LICENSE                        # MIT License
├── CONTRIBUTING.md                # Contribution guide
├── CODE_OF_CONDUCT.md             # Community standards
├── SECURITY.md                    # Security policy
├── .github/                       # Issue/PR templates + CI workflow
├── docker-compose.yml             # Multi-service Docker Compose (db, api, web)
├── .env.example                   # Backend environment template
├── backend/                       # Express + Prisma API (port 4000)
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma          # Data model (Admin, DocType, Authority, User, Request, Document)
│   │   └── seed.js                # Seed data (admin + 4 doc types + 4 authorities)
│   └── src/
│       └── index.js               # Express app + all API routes
└── frontend/                      # Next.js App Router (port 3000)
    ├── Dockerfile
    ├── next.config.mjs            # API rewrite proxy (/api → backend)
    ├── package.json
    ├── app/
    │   ├── layout.js              # Root layout + metadata
    │   ├── globals.css            # Tailwind theme + dark theme variables
    │   ├── page.js                # Landing page
    │   ├── login/                 # Citizen / Authority / Admin login
    │   ├── signup/                # Citizen sign-up (OTP + face check)
    │   └── dashboard/             # Role-based dashboard
    ├── components/
    │   └── ui.js                  # Shared UI primitives (btn, Card, Field, Badge, Logo, Public)
    └── lib/
        └── api.js                 # API client (session, fetch wrapper, file blob helpers)
```

---

## Quick Start — Run Locally

### Prerequisites

- Node.js 20+
- PostgreSQL (local, or run via Docker)
- `npm` or `yarn`

### 1. Clone the repository

```bash
git clone https://github.com/MahmudulHasanJoy/auru-aws.git
cd auru-aws
```

### 2. Backend (API + database)

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT_SECRET, DOC_KEY (64 hex chars), PORT
# Generate DOC_KEY with: openssl rand -hex 32

npm install
npx prisma db push
npm run seed          # seeds admin + document types + authorities
npm run dev           # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev           # http://localhost:3000
```

The frontend proxies `/api` requests to `http://localhost:4000` via `next.config.mjs`.

### 4. Demo login credentials

| Role | Username | Password |
|------|----------|----------|
| Government (Admin) | `admin` | `1234` |
| Authority (e.g. BRTA) | `BRTA` (or any authority code) | `1234` |
| Citizen | Any phone number (sign up first) | `1234` |

- OTP for every phone number: `1234`
- Face verification always shows: "Verified"

---

## Deploy on AWS EC2

Full deployment steps are in [`DEPLOY.md`](./DEPLOY.md).

**Summary:**

1. Launch an EC2 instance (t3.small or larger, Ubuntu 22.04 or 24.04).
2. Security group: open 22 (SSH) and 80 (HTTP); later 443 (HTTPS). Do **not** open 4000 or 5432.
3. Install Docker and Docker Compose v2.
4. Copy the project to the instance, create `.env` from `.env.example`, and generate secrets.
5. Run `docker compose up -d --build`.
6. Open `http://<EC2-public-IP>`.
7. For HTTPS, point a domain at the instance and put Caddy or nginx with Let's Encrypt in front of port 3000.

The API and database are **not** exposed to the internet — only the frontend (port 80) is public.

---

## Measuring Impact

If you're running Aura for a pilot or production deployment, track these metrics to measure impact:

| Metric | What it tells you | How to capture |
|--------|------------------|----------------|
| **Documents requested** | Citizen demand for digital public services | Count `Request` records over time |
| **Approval rate** | Authority responsiveness and process efficiency | `APPROVED` / total requests |
| **Average approval time** | Time from request to document issuance | `createdAt` → approval timestamp |
| **Active citizens** | User adoption | Distinct users with ≥1 request |
| **Active authorities** | Office engagement | Authorities with ≥1 approved request |
| **Documents downloaded** | End-to-end service completion | Download events in server access logs |
| **Encryption coverage** | Data-at-rest protection | 100% of `Document` rows (AES-256-GCM) |

Collect these from the backend database (`npx prisma studio` or direct SQL queries) and from server access logs.

---

## API Reference

### Public
- `GET /api/health` — Health check
- `GET /api/public/catalog` — Document types + authorities

### Authentication
- `POST /api/auth/login` — Role-based login (citizen / authority / government)
- `POST /api/auth/otp/send` — Request OTP for a phone number
- `POST /api/auth/otp/verify` — Verify OTP (mock: `1234`)
- `POST /api/auth/signup` — Citizen sign-up

### Citizen (requires `citizen` role)
- `GET /api/bootstrap` — Dashboard data (filtered by role)
- `POST /api/requests` — Create a document request
- `DELETE /api/requests/:id` — Cancel a pending request
- `GET /api/requests/:id/file` — Download an approved document (decrypted)

### Authority (requires `authority` role)
- `POST /api/authority/requests/:id/approve` — Approve + upload document file (`multipart/form-data`)

### Government (requires `government` role)
- `POST /api/admin/doc-types` — Create a document type
- `PUT /api/admin/doc-types/:id` — Rename a document type
- `DELETE /api/admin/doc-types/:id` — Delete a document type (if unused)
- `POST /api/admin/authorities` — Create an issuing authority
- `PUT /api/admin/authorities/:id` — Update an authority
- `DELETE /api/admin/authorities/:id` — Delete an authority

Errors return `{ error: "message" }` with the appropriate HTTP status code.

---

## Data Model

- **Admin** — Government administrator accounts
- **DocType** — Document type (code + name, e.g. `NID` / "National ID")
- **Authority** — Issuing office linked to one DocType
- **User** — Citizen account (name, NID, phone)
- **Request** — Citizen's document request (PENDING / APPROVED)
- **Document** — Encrypted file (AES-256-GCM: iv, authTag, data) linked to an approved Request

---

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). In short: open an issue first, create a branch, make your changes, and open a pull request.

---

## Security

See [`SECURITY.md`](./SECURITY.md) for our security policy and disclosure process.

**Important:** The `DOC_KEY` encrypts every stored document. If it is lost or changed, existing documents cannot be decrypted. Back it up together with your database.

---

## License

MIT. See [`LICENSE`](./LICENSE).

---

## Acknowledgments

This project was remade from the **AURU** inspiration project, adapted into a standalone repository with Docker Compose deployment on AWS EC2.