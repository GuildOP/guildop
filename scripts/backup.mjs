// Safe copy of the database (works while the bot runs). Keeps the 14 newest backups.
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const dataDir = resolve(root, process.env.DATA_DIR ?? 'data');
const source = join(dataDir, 'guildop.sqlite');
if (!existsSync(source)) { console.log('No database yet, nothing to back up.'); process.exit(0); }

const dir = join(dataDir, 'backups');
mkdirSync(dir, { recursive: true });
const file = join(dir, `guildop-${new Date().toISOString().slice(0, 10)}.sqlite`);
rmSync(file, { force: true });
const db = new DatabaseSync(source);
db.exec(`VACUUM INTO '${file.replaceAll("'", "''")}'`);
db.close();
for (const old of readdirSync(dir).filter((f) => f.endsWith('.sqlite')).sort().slice(0, -14)) rmSync(join(dir, old));
console.log(`Backup written: ${file}`);
