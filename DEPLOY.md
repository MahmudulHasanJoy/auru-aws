# Deploy Auru on AWS EC2 (Ubuntu 24.04)

## Architecture

Three containers orchestrated with Docker Compose:

- `db` — PostgreSQL 16 (not exposed publicly)
- `api` — Express 4 + Prisma API on port 4000 (not exposed publicly)
- `web` — Next.js 15 frontend on port 3000, exposed on port 80
- Caddy reverse proxy in front of the frontend, terminating Let's Encrypt TLS on port 443

Security group allows inbound TCP 80 and 443 only. SSH (22), the API port (4000), and the database port (5432) are **not** open to the internet.

No custom domain is required — the live deployment uses a free sslip.io name. If the instance is stopped and started, its public IP (and therefore the sslip.io URL) changes.

Secrets (`DATABASE_URL`, `JWT_SECRET`, `DOC_KEY`) are generated on the server and stored in `/opt/auru/.env` — they are never committed to this repository.

Free tier only. No billable resources beyond what the free tier covers.

---

## Steps

1. Launch an EC2 instance (Ubuntu 24.04).
2. Security group: allow TCP 80 (HTTP) and 443 (HTTPS) only. Do **not** open 22, 4000, or 5432 publicly.
3. Install Docker and Docker Compose v2:

   ```bash
   sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 unzip
   sudo usermod -aG docker $USER   # log out and back in
   ```

4. Copy the project to the instance (`scp`), then unzip and cd into it.
5. Create the secrets file:

   ```bash
   cp .env.example .env
   sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 16)/;s/^JWT_SECRET=.*/JWT_SECRET=$(openssl rand -hex 32)/;s/^DOC_KEY=.*/DOC_KEY=$(openssl rand -hex 32)/" .env
   ```

   Keep `.env` safe. If `DOC_KEY` is lost or changed, stored documents can no longer be decrypted.

6. Start everything:

   ```bash
   docker compose up -d --build
   ```

   The API creates the tables and seeds the starter data on first start.

7. Open the site over HTTPS. Logs: `docker compose logs -f api`. Update later with `docker compose up -d --build`.

8. Back up the `pgdata` volume together with `.env`:

   ```bash
   docker compose exec db pg_dump -U auru auru > backup.sql
   ```
