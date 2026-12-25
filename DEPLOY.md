# Production Deployment Guide — Solar Power (Django + React)

## 1. What this project is (verified analysis)

| Part | Fact |
|---|---|
| Backend | `bakend/` — Python, Django 6.1.1 + DRF 3.18.1, SQLite (`db.sqlite3`), uploads in `media/solar_systems/` (20 files). Dev only: `SECRET_KEY` hardcoded, `DEBUG=True`, `ALLOWED_HOSTS=[]` (`config/settings.py`) |
| API | `GET /api/solar_systems/` (public product list incl. `image` URL), `POST /api/loan_applications/` (Persian-validated loan form), `/admin/` (Django admin) |
| Frontend | `SolarPowerSite/solar-power-site/` — React 19 + Vite 8 + React Router 7 (routes `/`, `/products`, `/loan`, `/contact`), single CSS file, native `fetch` only |
| Backend link | `VITE_API_BASE_URL` with local fallback `http://127.0.0.1:8000` (`Products.jsx:6`, `Loan.jsx:4`). Real dev `.env` lives at `SolarPowerSite/.env` (one level above the Vite root) — **do not move it**; production does not depend on it |
| Images | API returns absolute `image` URLs built from the **request host**, so same-origin proxying makes product images work with zero code changes |
| External deps | None (no SMTP — dev `MAILERS` key is even a typo; console only. One map iframe to neshan.org in `Contact.jsx`) |

## 2. Production architecture (what was built and why)

```
Browser ──HTTPS──> Nginx (`web` container, ports 80/443)
  ├── /               -> React SPA bundle (try_files -> index.html: keeps
  │                       /products, /loan, /contact working on refresh)
  ├── /static/, /media/ -> files from the shared volume (no Django involved)
  ├── /api/, /admin/  -> proxy to Gunicorn (`backend:8000`)
  └── secrets (*.env, *.sqlite3, dotfiles) -> always denied (403)
Gunicorn (`backend` container, 3 sync workers) -> Django `config.production`
  -> SQLite at /data/db.sqlite3  (+ media /data/media, static /data/staticfiles)
```

- **Only 2 containers.** No Postgres/Redis: nothing in the stack needs them.
- **Same-origin `/api`**: the frontend is built with `VITE_API_BASE_URL=https://<your-domain>`, so the browser calls `https://<domain>/api/...` and Nginx proxies it. No browser CORS involved; dev fallback untouched.
- **Data safety**: named volume `app_data` mounted at `/data` in `backend` (read-write) and `web` (read-only). On first boot the entrypoint copies the existing `db.sqlite3` + `media/` from the image into `/data`, then runs only non-destructive `migrate --noinput`. Your records, migrations, and uploads are never deleted or reset.
- **Files and their purpose**

| File | Purpose |
|---|---|
| `docker-compose.yml` | The whole stack: `backend` + `web`, volumes, healthcheck |
| `.env` (you create from `.env.example`) | All secrets/hostnames — the ONLY file with real credentials, never committed |
| `bakend/Dockerfile` | Python 3.12-slim + Gunicorn image (reuses existing `requirements.prod.txt`) |
| `bakend/config/production.py` | Secure settings: `DEBUG=False`, env-based `SECRET_KEY`/`ALLOWED_HOSTS`/CORS/CSRF, `STATIC_ROOT`, proxy headers, fixed email backend, saner throttle (reuses existing file) |
| `bakend/docker-entrypoint.sh` | Seed-once → migrate → collectstatic → optional superuser → Gunicorn (reuses existing file) |
| `bakend/gunicorn.conf.py` | 3 workers, 60s timeout (reuses existing file) |
| `deploy/Dockerfile.web` | Builds the React bundle (`npm ci` + `npm run build`) then serves it via Nginx |
| `deploy/web.conf` | Nginx: SPA fallback, API/admin proxy, static/media, rate limits, secret blocking |
| `deploy/ssl.conf` | Placeholder include; `enable-ssl.sh` writes the 443 block here (bind-mounted, no rebuild) |
| `deploy/server-setup.sh` | One-time Ubuntu setup: Docker, UFW (22/80/443), fail2ban, auto-updates, swap |
| `deploy/deploy.sh` | Build + launch + smoke test on the server |
| `deploy/backup.sh` | Volume backup/restore (`backups/data-DATE.tar.gz`, keeps 14) |
| `deploy/enable-ssl.sh` | Free Let's Encrypt HTTPS via containerized certbot + renewal cron |

## 3. Server to buy

- **OS**: Ubuntu 24.04 LTS (64-bit). Nothing else is tested.
- **Minimum**: 1 vCPU / 2 GB RAM / 25 GB SSD (~€4–6/mo VPS class).
- **Recommended**: 2 vCPU / 4 GB RAM / 40 GB SSD if you expect campaign traffic or want headroom.
- **Network**: 1 public IPv4, ports 22/80/443 reachable. If the audience is in Iran, prefer a host with good routing to Iran (an Iranian VPS such as ParsPack/ArvanCloud, or a nearby location) — the site is Persian-language, `TIME_ZONE=Asia/Tehran`.
- **Domain (recommended)**: e.g. `example.com`. HTTPS needs a domain (Let's Encrypt does not issue for bare IPs). Without a domain you can still launch on `http://<server-IP>` and add the domain later (then rebuild `web` so the frontend bakes the new URL).

## 4. Deploy steps (after purchase)

**Values you will supply at that point**: server IP, SSH username (+ password or key), domain name (after DNS), and your chosen admin email/password. Nothing else.

1. **DNS**: A-record `example.com` → server IP, plus `www`. Wait for propagation (`nslookup example.com`).
2. **First SSH**: `ssh <user>@<server-IP>`. Use a key, disable password login later.
3. **Prepare server** (as root/sudo): copy the project first (step 4), then `sudo bash deploy/server-setup.sh`.
4. **Transfer project** to `/opt/solar-power` — either `git clone <your-repo>` (preferred; create a private repo first and push this folder) or `scp -r` from your PC. Verify `docker-compose.yml`, `bakend/db.sqlite3`, and `bakend/media/` arrived.
5. **Configure**: `cp .env.example .env`, edit `.env` — set `DOMAIN`, `VITE_API_BASE_URL=https://DOMAIN`, hosts/origins, a generated `DJANGO_SECRET_KEY` (`python3 -c "import secrets; print(secrets.token_urlsafe(50))"`), superuser password, `SSL_EMAIL`.
6. **Launch**: `bash deploy/deploy.sh` (refuses to run while `CHANGE_ME` placeholders remain; ends with an API smoke test).
7. **HTTPS**: `bash deploy/enable-ssl.sh`.
8. **Verify** (§6 below).
9. **Backups**: `bash deploy/backup.sh` once + add the printed cron lines; copy one archive off-server.

## 5. Migrations, updates, routine ops (all data-safe)

- Migrations run automatically on every `backend` start (`migrate --noinput`, never destructive). Manual check: `docker compose exec backend python manage.py showmigrations`.
- **Update without data loss**: `git pull` (or re-copy changed files) → `docker compose build backend web` → `docker compose up -d`. The `/data` volume is untouched, so loan records and uploads survive. Never run `flush`, never delete the `app_data` volume (`docker volume rm` = data loss).
- **Admin login**: `https://DOMAIN/admin/` with the superuser from `.env`. To create one later: `docker compose exec backend python manage.py createsuperuser`.
- **Logs**: `docker compose logs -f backend|web`. **Restart**: `docker compose restart web`.

## 6. Verification checklist (post-deploy)

- [ ] `http://DOMAIN/` loads the homepage; `/products`, `/loan`, `/contact` work directly and on refresh (SPA fallback).
- [ ] Products show names, prices, and **images** (served from `/media/`).
- [ ] Test loan submission reaches the backend (record visible in `/admin/` → delete the test row after).
- [ ] `curl https://DOMAIN/api/solar_systems/` returns JSON; `curl -I https://DOMAIN/admin/` → 301/302.
- [ ] `curl -I http://DOMAIN/.env` and `/db.sqlite3` → 403/404 (never 200).
- [ ] `docker compose ps` → both `running`, backend `healthy`.
- [ ] Backup archive exists in `backups/` and one copy is off-server.

## 7. SQLite in production — risks and escape hatch

SQLite fits this workload (catalog reads + occasional loan-form writes), but know the limits: single-writer locking (concurrent POSTs serialize; 3 Gunicorn workers share one file via the volume), no replication/failover, and backups are file copies (script handles this while the backend is briefly stopped for restores). **Do not migrate now** — but if loan volume grows or you add a second server, switch to Postgres without code changes: set `DATABASE_URL=postgres://...` in `.env` (already wired in `production.py` via `dj-database-url`; `psycopg` is in the image). Plan a maintenance window for the one-time data copy.

## 8. Security recap

Secrets only in server-side `.env` (mode `600`, never committed — root `.gitignore` enforces this; `.env.example` files contain placeholders only). Firewall: 22/80/443 only + fail2ban for SSH. HTTPS via Let's Encrypt with HSTS after activation. Containers run Django as non-root (`appuser`); Nginx serves static directly so Django never touches files with `DEBUG` off. Keep Ubuntu + images updated (`unattended-upgrades` + periodic `docker compose pull` for base images).

## 9. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `ALLOWED_HOSTS` 400 error | `.env` `DJANGO_ALLOWED_HOSTS` must contain the domain (and IP if testing by IP); `docker compose up -d backend` after editing |
| Frontend calls `127.0.0.1:8000` in prod | `web` was built with the dev fallback — set `VITE_API_BASE_URL` in root `.env` and `docker compose build web && docker compose up -d web` |
| Product images 404 | `docker compose exec backend ls /data/media` empty? Re-seed once: `docker compose exec backend sh -c 'cp -r /app/media/. /data/media/'`, then check Nginx `/media/` location |
| `backend` never healthy | `docker compose logs backend` — usually a bad `.env` value or a failed migration; fix, `up -d` again |
| Certbot fails | DNS not yet pointing here, or port 80 blocked — verify `curl http://DOMAIN/.well-known/acme-challenge/x` reaches Nginx first |
| Out of disk during build | Small VPS: the setup script adds 2G swap; also `docker system prune -f` for old layers |

## 10. Local verification (what was checked here vs on the server)

Tested on this PC (backend venv, Django 6.1.1): `manage.py check` → **no issues**; `makemigrations --check --dry-run` → **no changes** (migrations in sync); `production.py` + `gunicorn.conf.py` → **compile OK**. API integration test below (dev server, read-only GETs) confirms the exact routes Nginx will proxy.
Blocked here (no Node.js / Docker on this PC) — run on the server:
`cd SolarPowerSite/solar-power-site && npm ci && npm run lint && npm run build` (expect `dist/` output, no errors);
`docker compose config` (validates YAML + interpolation);
`bash deploy/deploy.sh` (full launch + smoke test).

## Appendix — values needed only AFTER you buy the server

`SERVER_IP`, `SSH_USER` (+ key/password), `DOMAIN` (+ DNS done), `SSL_EMAIL`, chosen `DJANGO_SUPERUSER_PASSWORD`. Send exactly these five and deployment can proceed with no further questions.
