#!/bin/bash
# Build + launch the stack. Run on the server from the project root
# (the folder containing docker-compose.yml):
#   bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from template."
  echo ">>> Edit .env with real values (DOMAIN, secret key, passwords), then re-run."
  exit 1
fi

if grep -q "CHANGE_ME" .env; then
  echo "ERROR: .env still contains CHANGE_ME placeholders. Edit .env first."
  exit 1
fi

echo "==> Building images..."
docker compose build --pull

echo "==> Starting containers..."
docker compose up -d

echo "==> Waiting for backend health..."
for _ in $(seq 1 30); do
  if [ "$(docker compose ps backend --format '{{.Health}}' 2>/dev/null || true)" = "healthy" ]; then
    break
  fi
  sleep 5
done
docker compose ps

echo "==> Smoke test (through Nginx)..."
curl -fsS http://127.0.0.1/api/solar_systems/ | head -c 300
echo
echo "DEPLOYED. Open http://$(grep '^DOMAIN=' .env | cut -d= -f2) (or the server IP)."
