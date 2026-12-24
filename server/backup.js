import { backup } from 'node:sqlite';
import { mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config.js';
import { db } from './db.js';

// A copy of the database every day in DATA_DIR/backups, made in small steps so the bot never stops for it.
// The keys typed in module settings are encrypted inside the copy; the key itself (secret.key) is not in it.
const DIR = join(config.dataDir, 'backups');
const files = () => { try { return readdirSync(DIR).filter((f) => /^guildop-.*\.sqlite$/.test(f)).sort(); } catch { return []; } };
export const lastBackup = () => { const f = files().at(-1); return f ? Math.floor(statSync(join(DIR, f)).mtimeMs / 1000) : null; };

let running = null;
export const backupNow = () => (running ??= (async () => {
  mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const file = join(DIR, `guildop-${new Date().toISOString().slice(0, 10)}.sqlite`);
  await backup(db, `${file}.tmp`);
  renameSync(`${file}.tmp`, file);
  for (const old of files().slice(0, -Math.max(1, config.BACKUP_KEEP))) rmSync(join(DIR, old), { force: true });
  return file;
})().finally(() => { running = null; }));

export function startBackups() {
  if (!config.BACKUP_KEEP) return;
  const check = () => { if (Date.now() / 1000 - (lastBackup() ?? 0) > 86_400) backupNow().catch((e) => console.error('backup:', e.message)); };
  setTimeout(check, 60_000).unref();
  setInterval(check, 3600_000).unref();
}
