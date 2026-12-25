#!/bin/bash
# Enable free HTTPS via Let's Encrypt. Run on the server from the project root
# AFTER DNS points DOMAIN to this server and the stack is up on port 80:
#   bash deploy/enable-ssl.sh
# Uses a containerized certbot (no host install). Renewal cron is printed at the end.
set -euo pipefail
cd "$(dirname "$0")/.."

# shellcheck disable=SC1091
set -a; [ -f .env ] && . ./.env; set +a
DOMAIN="${DOMAIN:?Set DOMAIN in .env}"
SSL_EMAIL="${SSL_EMAIL:?Set SSL_EMAIL in .env}"

echo "==> Issuing certificate for ${DOMAIN} (+ www)..."
docker run --rm \
  -v certbot_www:/var/www/certbot \
  -v certbot_certs:/etc/letsencrypt \
  certbot/certbot certonly --webroot -w /var/www/certbot \
  -d "$DOMAIN" -d "www.$DOMAIN" \
  --email "$SSL_EMAIL" --agree-tos --non-interactive

echo "==> Writing deploy/ssl.conf (443 server block)..."
cat > deploy/ssl.conf <<EOF
# Managed by deploy/enable-ssl.sh — do not edit by hand (re-runnable).
server {
  listen 443 ssl;
  http2 on;
  server_name ${DOMAIN} www.${DOMAIN};

  ssl_certificate /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;
  ssl_protocols TLSv1.2 TLSv1.3;

  client_max_body_size 20m;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options nosniff always;
  add_header X-Frame-Options DENY always;

  location ~ /\. { deny all; }
  location ~* (\\.sqlite3\$|\\.sqlite3-journal\$|\\.env\$) { deny all; }

  location /static/ {
    alias /data/staticfiles/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    access_log off;
  }
  location /media/ {
    alias /data/media/;
    expires 7d;
    access_log off;
  }
  location /api/ {
    proxy_pass http://django_backend;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 60s;
  }
  location /admin/ {
    proxy_pass http://django_backend;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 60s;
  }
  location / {
    root /usr/share/nginx/html;
    try_files \$uri \$uri/ /index.html;
  }
}
EOF

docker compose up -d web
sleep 3
curl -fsSI "https://${DOMAIN}/api/solar_systems/" | head -n 3
echo
echo "HTTPS LIVE. Add this cron for auto-renewal (crontab -e):"
echo "  0 4 * * * cd $(pwd) && docker run --rm -v certbot_www:/var/www/certbot -v certbot_certs:/etc/letsencrypt certbot/certbot renew --quiet && docker compose exec web nginx -s reload"
echo "Optional hardening: after verifying HTTPS, redirect port 80 -> 443 (see DEPLOY.md)."
