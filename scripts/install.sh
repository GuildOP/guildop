#!/usr/bin/env bash
# GuildOP server install. Run ONCE as your normal user (not root): sudo bash scripts/install.sh
# Installs Node.js 24, Caddy (free automatic HTTPS), a firewall and the GuildOP service.
set -euo pipefail

[ "$(id -u)" -eq 0 ] || { echo "Run it with sudo:  sudo bash scripts/install.sh"; exit 1; }
RUN_USER="${SUDO_USER:-}"
[ -n "$RUN_USER" ] && [ "$RUN_USER" != "root" ] || { echo "Log in as your normal user (for example: bot), then run: sudo bash scripts/install.sh"; exit 1; }
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
. /etc/os-release
[ "$ID" = "ubuntu" ] || echo "Warning: made for Ubuntu 22.04/24.04, you have $PRETTY_NAME."

export DEBIAN_FRONTEND=noninteractive
echo "==> Packages"
apt-get update -y
apt-get install -y curl git ca-certificates gnupg ufw debian-keyring debian-archive-keyring apt-transport-https

if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  echo "==> Node.js 24"
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi

if ! command -v caddy >/dev/null; then
  echo "==> Caddy"
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

echo "==> Firewall (SSH, HTTP, HTTPS)"
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null

echo "==> Service"
cat > /etc/systemd/system/guildop.service <<UNIT
[Unit]
Description=GuildOP (Discord bot and website)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$RUN_USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server/index.js
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=read-only
ReadWritePaths=$APP_DIR

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable guildop >/dev/null

# Lets the bot user restart its own service without typing a password.
cat > /etc/sudoers.d/guildop <<SUDO
$RUN_USER ALL=(root) NOPASSWD: /usr/bin/systemctl restart guildop, /usr/bin/systemctl start guildop, /usr/bin/systemctl stop guildop, /usr/bin/systemctl reload caddy, /usr/bin/tee /etc/caddy/Caddyfile
SUDO
chmod 440 /etc/sudoers.d/guildop
visudo -cf /etc/sudoers.d/guildop >/dev/null

echo
echo "Done. Next, as $RUN_USER:   bash scripts/setup.sh"
