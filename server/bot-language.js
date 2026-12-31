import { all } from './db.js';
import { restartBot } from './bot.js';
import { client } from './discord.js';
import { shared } from './i18n.js';
import { languages } from './locales.js';
import { withLimits } from './module-form.js';
import { findModule, getModule, modules, refreshPost, saveModule } from './modules/index.js';
import { botLocale, saveSiteSettings, siteSettings } from './settings.js';

// The settings of a module keep the texts it came with, as they were when they were saved. In another language they are
// looked up again. What the owner wrote is not in the files of the languages, so it stays.
function translator(from, to) {
  // Every sentence with its English, and each line of the long ones: a list of questions is kept one by one.
  const pairs = (code) => Object.entries(languages.get(code).text).flatMap(([en, said]) => {
    const a = en.split('\n'), b = said.split('\n');
    return [[en, said], ...(a.length > 1 && a.length === b.length ? a.map((line, n) => [line, b[n]]) : [])];
  });
  const first = (list) => { const m = new Map(); for (const [k, v] of list) if (k && v && !m.has(k)) m.set(k, v); return m; };
  const known = first(pairs(to));
  // Installed modules bring no English file: their sentence in English is the key itself.
  const usual = first([...[...pairs(from), ...pairs(to)].map(([en]) => [en, en]), ...['en', from].flatMap(pairs).map(([en, said]) => [said, en])]);
  // "ticket" or "log-voice" can be the name of a command or of a channel: one plain word in small letters is left alone.
  return (s, max = Infinity) => {
    const en = /^[\p{Ll}\d_-]*$/u.test(s) ? undefined : usual.get(s);
    const said = en && (known.get(en) ?? en);
    return said && said.length <= max ? said : s;
  };
}
function translated(fields, cfg, say) {
  const out = { ...cfg };
  for (const f of fields) {
    const v = out[f.key];
    if (['text', 'textarea'].includes(f.type) && typeof v === 'string') out[f.key] = say(v, f.maxLength);
    else if (f.type === 'list' && Array.isArray(v)) out[f.key] = v.map((item) => translated(f.fields ?? [], item, say));
  }
  return out;
}

// The panels already in the channels. Only actions marked `preview` run: they build a message and do nothing else. A
// panel that was deleted is not posted again.
const redrawPanels = shared(async (guildId) => {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) return;
  for (const mod of modules) {
    const { enabled, config: cfg } = getModule(guildId, mod);
    for (const a of enabled ? mod.actions ?? [] : []) {
      if (!a.preview) continue;
      const from = a.fields?.find((f) => f.from);
      for (const body of from ? (cfg[from.from.list] ?? []).map((x) => ({ [from.key]: x[from.from.value] })) : [{}]) {
        try {
          await a.run({ cfg, guild, guildId, channel: null, body, publish: async (payload, slot = a.key) => { await refreshPost(guildId, mod.name, slot, payload); return { id: '0' }; } });
        } catch (e) { console.warn(`[${mod.name}] ${a.key}: ${e.message}`); }
      }
    }
  }
});

// Saves settings of the site. When they change what the bot speaks, its commands, its texts and its panels follow.
export async function saveSettings(patch) {
  const from = botLocale(), only = siteSettings().botOnly;
  const saved = saveSiteSettings(patch);
  const to = botLocale();
  if (from === to && only === saved.botOnly) return saved;
  // Installed modules read some of their texts while they load. This also sends the commands to Discord.
  await restartBot();
  if (from === to) return saved;
  const say = translator(from, to);
  for (const { guild_id: guildId, module } of all('SELECT guild_id, module FROM module_config')) {
    const mod = findModule(module);
    if (!mod?.fields?.length) continue;
    const { enabled, config } = getModule(guildId, mod);
    const next = translated(withLimits(mod.fields, mod.schema), config, say);
    if (JSON.stringify(next) === JSON.stringify(config)) continue;
    try { saveModule(guildId, mod, enabled, next); } catch (e) { console.warn(`[${module}] texts not translated: ${e.message}`); }
  }
  for (const guildId of client.guilds.cache.keys()) await redrawPanels(guildId);
  return saved;
}
