import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as discord from 'discord.js';
import { z } from 'zod';
import { config } from './config.js';
import { all, execSchema, get, run, tx } from './db.js';
import { client } from './discord.js';
import { fill, shared, tr } from './i18n.js';
import { forgetWords, learnWords } from './locales.js';
import { findModule, forgetStates, getModule, modules, publishPost, refreshPost } from './modules/index.js';
import { makeLog } from './modules/logging.js';
import { now } from './util.js';
import { registerUserData } from './privacy.js';
import { checkUrl, json, request } from './safe-fetch.js';
import { v2 } from './v2.js';

export const MODULES_DIR = join(config.dataDir, 'modules');
export const API_VERSION = 1;
export const loadErrors = [];

// What an installed module may use. Modules never import GuildOP files directly, so they keep working across updates.
const api = (name) => ({
  z, discord, client, tr, fill, now, v2,
  // What came after 1.8, to look for before using it: 'dm' (direct), 'save' (actions), 'beforeBan', 'transcripts'.
  can: ['dm', 'save', 'beforeBan', 'desk'],
  // A private log channel in the category of the logs, found again by its name: logChannel(guild, name, roles that read).
  logChannel: (guild, name, roles) => makeLog(guild, getModule(guild.id, findModule('logging')).config, name, roles),
  // shared(fn): fn builds a message for a whole channel, so it uses the language of the site. See memberLanguage.
  shared,
  // http.json(url, options) and http.request(url, options): the only safe way to call the internet (see safe-fetch.js).
  http: { json, request, checkUrl },
  db: { run, get, all, tx },
  // A message the module keeps up to date: publish(guildId, slot, channel, payload), refresh(guildId, slot, payload).
  posts: { publish: (guildId, slot, channel, payload) => publishPost(guildId, name, slot, channel, payload), refresh: (guildId, slot, payload) => refreshPost(guildId, name, slot, payload) },
  // Sends to a channel of the guild. Null when the channel is gone or closed to the bot: never throws.
  send: async (guildId, channelId, payload) => {
    const ch = channelId && client.guilds.cache.get(guildId)?.channels.cache.get(channelId);
    return ch?.isTextBased() ? ch.send(payload).catch(() => null) : null;
  },
  config: { publicUrl: config.PUBLIC_URL, guilds: config.guilds, mainGuild: config.mainGuild },
});

export const readManifest = (dir) => JSON.parse(readFileSync(join(dir, 'module.json'), 'utf8'));

function migrate(name, migrations = []) {
  const done = new Set(all('SELECT n FROM module_migrations WHERE module = ?', name).map((r) => r.n));
  migrations.forEach((sql, n) => {
    if (done.has(n)) return;
    tx(() => {
      execSchema(sql);
      run('INSERT INTO module_migrations (module, n) VALUES (?, ?)', name, n);
    });
  });
}

// Loads every module folder in data/modules. A broken module is skipped, never fatal.
// Drops the installed modules from memory, so a restart of the bot loads the folders on disk again.
export function unloadInstalledModules() {
  for (let n = modules.length - 1; n >= 0; n--) if (modules[n].installed) modules.splice(n, 1);
  loadErrors.length = 0;
  forgetWords();
  forgetStates();
}

export async function loadInstalledModules() {
  if (!existsSync(MODULES_DIR)) return;
  for (const dir of readdirSync(MODULES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const path = join(MODULES_DIR, dir.name);
    try {
      const manifest = readManifest(path);
      if (manifest.api !== API_VERSION) throw new Error(`needs module API ${manifest.api}, this GuildOP has ${API_VERSION}`);
      if (modules.some((m) => m.name === manifest.name)) throw new Error('name already used');
      // Before the module itself: some of its texts are read while it loads.
      const words = join(path, 'locales.json');
      if (existsSync(words)) learnWords(JSON.parse(readFileSync(words, 'utf8')));
      const factory = (await import(`${pathToFileURL(join(path, 'index.js')).href}?v=${Date.now()}`)).default;
      const mod = factory(api(manifest.name));
      migrate(manifest.name, mod.migrations);
      registerUserData(manifest.name, mod.userData);
      modules.push({ fields: [], ...mod, name: manifest.name, title: manifest.title, description: manifest.description, installed: true, version: manifest.version, botPermissions: manifest.botPermissions ?? [], intents: manifest.intents ?? [] });
    } catch (e) {
      loadErrors.push({ name: dir.name, error: e.message });
      console.warn(`Module "${dir.name}" not loaded: ${e.message}`);
    }
  }
}
