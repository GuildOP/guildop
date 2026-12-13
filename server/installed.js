import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as discord from 'discord.js';
import { z } from 'zod';
import { config } from './config.js';
import { all, db, get, run, tx } from './db.js';
import { client } from './discord.js';
import { fill, tr } from './i18n.js';
import { modules } from './modules/index.js';
import { now } from './util.js';
import { v2 } from './v2.js';

export const MODULES_DIR = join(config.dataDir, 'modules');
export const API_VERSION = 1;
export const loadErrors = [];

// What an installed module may use. Modules never import GuildOP files directly, so they keep working across updates.
const api = () => ({
  z, discord, client, tr, fill, now, v2,
  db: { run, get, all, tx },
  config: { publicUrl: config.PUBLIC_URL, guilds: config.guilds, mainGuild: config.mainGuild },
});

export const readManifest = (dir) => JSON.parse(readFileSync(join(dir, 'module.json'), 'utf8'));

function migrate(name, migrations = []) {
  const done = new Set(all('SELECT n FROM module_migrations WHERE module = ?', name).map((r) => r.n));
  migrations.forEach((sql, n) => {
    if (done.has(n)) return;
    tx(() => {
      db.exec(sql);
      run('INSERT INTO module_migrations (module, n) VALUES (?, ?)', name, n);
    });
  });
}

// Loads every module folder in data/modules. A broken module is skipped, never fatal.
// Drops the installed modules from memory, so a restart of the bot loads the folders on disk again.
export function unloadInstalledModules() {
  for (let n = modules.length - 1; n >= 0; n--) if (modules[n].installed) modules.splice(n, 1);
  loadErrors.length = 0;
}

export async function loadInstalledModules() {
  if (!existsSync(MODULES_DIR)) return;
  for (const dir of readdirSync(MODULES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const path = join(MODULES_DIR, dir.name);
    try {
      const manifest = readManifest(path);
      if (manifest.api !== API_VERSION) throw new Error(`needs module API ${manifest.api}, this GuildOP has ${API_VERSION}`);
      if (modules.some((m) => m.name === manifest.name)) throw new Error('name already used');
      const factory = (await import(`${pathToFileURL(join(path, 'index.js')).href}?v=${Date.now()}`)).default;
      const mod = factory(api());
      migrate(manifest.name, mod.migrations);
      modules.push({ fields: [], ...mod, name: manifest.name, title: manifest.title, description: manifest.description, installed: true, version: manifest.version });
    } catch (e) {
      loadErrors.push({ name: dir.name, error: e.message });
      console.warn(`Module "${dir.name}" not loaded: ${e.message}`);
    }
  }
}
