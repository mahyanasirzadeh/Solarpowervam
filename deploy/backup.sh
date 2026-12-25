#!/bin/bash
# Back up SQLite + media + static from the persistent volume.
# Run on the server from the project root:
#   bash deploy/backup.sh
# Restore: bash deploy/backup.sh restore backups/data-YYYY-MM-DD.tar.gz
# Example cron (daily at 03:00):
# 0 3 * * * cd /path/to/project && bash deploy/backup.shset -euo pipefail
cd "$(dirname "$0")/.."

if [ "${1:-}" = "restore" ] && [ -n "${2:-}" ]; then
  ARCHIVE="$2"
  echo "==> Stopping backend to restore safely..."
  docker compose stop backend
  docker compose run --rm -v "$(pwd)/backups:/backups" backend \
    tar xzf "/backups/$(basename "$ARCHIVE")" -C /data
  docker compose start backend
  echo "RESTORED from $ARCHIVE (old data replaced — pre-restore backup advised)."
  exit 0
fi

mkdir -p backups
STAMP=$(date +%F)
docker compose run --rm -v "$(pwd)/backups:/backups" backend \
  tar czf "/backups/data-${STAMP}.tar.gz" -C /data .
ls -la "backups/data-${STAMP}.tar.gz"
# Keep the last 14 backups.
ls -t backups/data-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
echo "BACKUP DONE: backups/data-${STAMP}.tar.gz (also copy off-server)."
