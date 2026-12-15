# Deploy Aura on AWS EC2 (Ubuntu 22.04 or 24.04)

1. Launch a t3.small or larger. Security group: allow 22 (SSH) and 80 (HTTP), later 443 (HTTPS). Do not open 4000 or 5432.
2. Install Docker:
       sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 unzip
       sudo usermod -aG docker $USER   # log out and back in
3. Copy `aura.zip` to the server (`scp`), then `unzip aura.zip && cd aura`.
4. Create the secrets file:
       cp .env.example .env
       sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 16)/;s/^JWT_SECRET=.*/JWT_SECRET=$(openssl rand -hex 32)/;s/^DOC_KEY=.*/DOC_KEY=$(openssl rand -hex 32)/" .env
   Keep `.env` safe. If DOC_KEY is lost or changed, stored documents can no longer be opened.
5. Start everything: `docker compose up -d --build`. The API creates the tables and seeds the starter data on first start.
6. Open http://<EC2-public-IP>. Logs: `docker compose logs -f api`. Update later with `docker compose up -d --build`.
7. HTTPS: point a domain at the instance and put Caddy or nginx with Let's Encrypt in front of port 3000.

Back up the `pgdata` volume (for example `docker compose exec db pg_dump -U aura aura > backup.sql`) together with `.env`.
