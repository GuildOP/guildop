#!/usr/bin/env bash
# Update GuildOP to the latest version:  bash scripts/update.sh
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
node scripts/backup.mjs
git pull --ff-only
npm ci --no-audit --no-fund
npm run build
sudo systemctl restart guildop
echo "Updated. Logs: journalctl -u guildop -f"
