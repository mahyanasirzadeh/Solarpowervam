#!/bin/bash
# One-time server preparation: Ubuntu 24.04 LTS.
# Run as root (or with sudo) on a FRESH server:
#   sudo bash deploy/server-setup.sh
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

echo "==> Updating packages..."
apt-get update
apt-get upgrade -y

echo "==> Installing Docker (official repo)..."
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

echo "==> Firewall (allow SSH/HTTP/HTTPS only)..."
apt-get install -y ufw fail2ban unattended-upgrades
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> fail2ban (SSH brute-force protection)..."
systemctl enable --now fail2ban

echo "==> Automatic security updates..."
systemctl enable --now unattended-upgrades

TOTAL_MEM_MB=$(free -m | awk '/^Mem:/{print $2}')
if [ "$TOTAL_MEM_MB" -lt 4000 ] && [ ! -f /swapfile ]; then
  echo "==> Creating 2G swapfile (small VPS build safety)..."
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> App directory..."
mkdir -p /opt/solar-power
echo
echo "DONE. Next: copy the project to /opt/solar-power (see DEPLOY.md step 4)."
