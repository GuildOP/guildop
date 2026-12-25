#!/usr/bin/env bash
# GuildOP setup. Run after install.sh, as your normal user:  bash scripts/setup.sh
# Asks a few questions, writes .env, builds the site, turns on HTTPS and starts everything.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[ "$(id -u)" -ne 0 ] || { echo "Do not run this as root. Use your normal user."; exit 1; }

ask() { # ask VAR "Question" [default]
  local v; read -r -p "$2${3:+ [$3]}: " v; printf -v "$1" '%s' "${v:-${3:-}}"
}
ask_secret() { local v; read -r -s -p "$2: " v; echo; printf -v "$1" '%s' "$v"; }

echo "GuildOP setup. You need: your domain, and the Discord values from README step 3."
echo
ask DOMAIN "Your domain (example: guild.example.com)"
ask CLIENT_ID "Discord Application ID"
ask_secret CLIENT_SECRET "Discord Client Secret (hidden)"
ask_secret TOKEN "Discord Bot Token (hidden)"
ask GUILD "Your Discord Server ID"
ask LOCALE "Language: $(ls locales | sed 's/\.json$//' | tr '\n' ' ')" en
ask ADMINS "Extra admin Discord user IDs, comma separated (optional)" ""

[ -n "$DOMAIN" ] && [ -n "$CLIENT_ID" ] && [ -n "$TOKEN" ] && [ -n "$GUILD" ] || { echo "Domain, Application ID, token and server ID are required."; exit 1; }

umask 077
cat > .env <<ENV
NODE_ENV=production
PUBLIC_URL=https://$DOMAIN
DEFAULT_LOCALE=$LOCALE
DISCORD_CLIENT_ID=$CLIENT_ID
DISCORD_CLIENT_SECRET=$CLIENT_SECRET
DISCORD_TOKEN=$TOKEN
GUILD_ID=$GUILD
EXTRA_GUILD_IDS=
ADMIN_USER_IDS=$ADMINS
HOST=127.0.0.1
PORT=3000
DATA_DIR=data
ENV
chmod 600 .env
echo "==> .env written (only you can read it)"

echo "==> Installing and building (1-2 minutes)"
npm ci --no-audit --no-fund
npm run build

echo "==> Checking Discord"
node scripts/check.mjs || { echo; echo "Fix the lines marked with ✗ (edit .env, then run: node scripts/check.mjs), then run this script again."; exit 1; }

echo "==> HTTPS for $DOMAIN"
sudo tee /etc/caddy/Caddyfile >/dev/null <<CADDY
$DOMAIN {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000
}
CADDY
sudo systemctl reload caddy

echo "==> Starting GuildOP"
sudo systemctl restart guildop
echo
echo "Done. Open https://$DOMAIN and sign in with Discord."
echo "Logs: journalctl -u guildop -f"
