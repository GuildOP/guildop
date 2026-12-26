import { z } from 'zod';
import { all, get, run } from './db.js';
import { restartBot } from './bot.js';
import { tr } from './i18n.js';
import { catalog, install } from './installer.js';
import { findModule, forbiddenRole, getModule, saveModule, syncCommands } from './modules/index.js';
import { embedPayload } from './embeds.js';
import { MASK, maskConfig } from './secrets.js';
import { now } from './util.js';

// The settings of one server in a file, to continue with another GuildOP: from the trial to your own bot, or from one
// host to another. It is the same Discord server, so its channels and roles keep their ids. Passwords and API keys are
// not in the file, and neither is anything about the members.

const secretsOf = (mod, cfg) => Object.entries(maskConfig(mod, cfg)).filter(([k, v]) => v === MASK && mod.fields.some((f) => f.key === k && f.type === 'secret')).map(([k]) => k);

export function exportSettings(guild) {
  return {
    guildop: 1, guildId: guild.id, guildName: guild.name, savedAt: new Date().toISOString(),
    modules: all('SELECT module FROM module_config WHERE guild_id = ? ORDER BY module', guild.id).map((r) => findModule(r.module)).filter(Boolean).map((mod) => {
      const { enabled, config } = getModule(guild.id, mod);
      const secrets = secretsOf(mod, config);
      return { name: mod.name, enabled, config: { ...config, ...Object.fromEntries(secrets.map((k) => [k, ''])) }, ...(secrets.length && { secrets }) };
    }),
    embeds: all('SELECT name, payload FROM embeds WHERE guild_id = ? ORDER BY id', guild.id).map((e) => ({ name: e.name, payload: JSON.parse(e.payload) })),
  };
}

const fileSchema = z.object({
  guildop: z.literal(1), guildId: z.string().regex(/^\d{17,20}$/),
  modules: z.array(z.object({ name: z.string().max(40), enabled: z.boolean(), config: z.record(z.string(), z.unknown()), secrets: z.array(z.string().max(60)).max(40).default([]) })).max(200),
  embeds: z.array(z.object({ name: z.string().trim().min(1).max(80), payload: embedPayload })).max(200).default([]),
});

// `mayInstall`: the modules that are missing here come from the store first. Each module stands alone: one that is
// refused does not stop the others. Returns what was done, for the panel.
export async function importSettings(guildId, input, userId, { mayInstall = false } = {}) {
  const parsed = fileSchema.safeParse(input);
  if (!parsed.success) throw Object.assign(new Error(tr('This is not a settings file of GuildOP.')), { status: 400 });
  const file = parsed.data;
  if (file.guildId !== guildId) throw Object.assign(new Error(tr('This file comes from another Discord server: its channels and roles do not exist here.')), { status: 400 });

  const failed = [];
  if (mayInstall) {
    const store = new Set((await catalog().catch(() => [])).map((m) => m.name));
    const wanted = file.modules.filter((m) => !findModule(m.name) && store.has(m.name));
    let added = 0;
    for (const m of wanted) await install(m.name).then(() => added++, (e) => console.warn(`Module "${m.name}": ${e.message}`));
    if (added) await restartBot();
  }

  const done = [], secrets = [];
  for (const m of file.modules) {
    const mod = findModule(m.name);
    const title = mod ? tr(mod.title) : m.name;
    if (!mod) { failed.push({ title, why: tr('This module is not installed here.') }); continue; }
    try {
      // The mask keeps a password that was already typed here.
      const cfg = { ...m.config, ...Object.fromEntries(m.secrets.map((k) => [k, MASK])) };
      const role = forbiddenRole(guildId, mod, cfg, userId);
      if (role) throw new Error(tr('Your own role must be above "{name}" to use it here.', { name: role.name }));
      const { config } = saveModule(guildId, mod, m.enabled, cfg);
      done.push(title);
      if (m.secrets.some((k) => !config[k])) secrets.push(title);
    } catch (e) { failed.push({ title, why: e instanceof z.ZodError ? tr('Its settings are not valid here.') : e.message }); }
  }
  let embeds = 0;
  for (const e of file.embeds) {
    const payload = JSON.stringify(e.payload);
    if (get('SELECT 1 FROM embeds WHERE guild_id = ? AND name = ? AND payload = ?', guildId, e.name, payload)) continue;
    run('INSERT INTO embeds (guild_id, name, payload, created_by, updated_at) VALUES (?, ?, ?, ?, ?)', guildId, e.name, payload, userId, now());
    embeds++;
  }
  await syncCommands(guildId);
  return { done, failed, secrets, embeds };
}
