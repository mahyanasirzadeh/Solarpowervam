#!/bin/sh
# Backend container entrypoint: seed + migrate + collectstatic, then serve.
set -eu

SQLITE_FILE="${SQLITE_PATH:-/data/db.sqlite3}"
MEDIA_DIR="${MEDIA_ROOT:-/data/media}"
STATIC_DIR="${STATIC_ROOT:-/data/staticfiles}"

mkdir -p "$(dirname "$SQLITE_FILE")" "$MEDIA_DIR" "$STATIC_DIR"

# First-boot seed: copy the catalog DB + product images baked into the image
# into the persistent /data volume (skipped on later boots).
if [ ! -f "$SQLITE_FILE" ] && [ -f "/app/db.sqlite3" ]; then
  echo "[entrypoint] seeding database from image..."
  cp /app/db.sqlite3 "$SQLITE_FILE"
fi
if [ -z "$(ls -A "$MEDIA_DIR" 2>/dev/null)" ] && [ -d "/app/media" ]; then
  echo "[entrypoint] seeding media from image..."
  cp -r /app/media/. "$MEDIA_DIR"/
fi

echo "[entrypoint] running migrations..."
python manage.py migrate --noinput

echo "[entrypoint] collecting static files..."
python manage.py collectstatic --noinput --clear

if [ -n "${DJANGO_SUPERUSER_USERNAME:-}" ] && [ -n "${DJANGO_SUPERUSER_PASSWORD:-}" ] && [ -n "${DJANGO_SUPERUSER_EMAIL:-}" ]; then
  echo "[entrypoint] ensuring superuser '${DJANGO_SUPERUSER_USERNAME}' exists..."
  python manage.py createsuperuser --noinput || true
fi

echo "[entrypoint] starting gunicorn..."
exec gunicorn config.wsgi:application -c gunicorn.conf.py
