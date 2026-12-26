import { createHash } from 'node:crypto';
import { all, execSchema, get, run, tx } from './db.js';
import { config } from './config.js';
import { client } from './discord.js';
import { findModule, forgetGuild, forgetStates, getModule, modules } from './modules/index.js';
import { inLocale, tr } from './i18n.js';
import { forgetPrefs } from './members.js';
import { siteSettings } from './settings.js';

// Everything about personal information (Quebec Law 25): what is kept, export, erasure, retention, and the
// policy text built from the modules that are really on.

const now = () => Math.floor(Date.now() / 1000);
const DAY = 86400;
const SAFE = /^[a-z][a-z0-9_]*$/;

// Where GuildOP itself keeps data about a person. `keep` rows survive an erasure request, with the reason.
const CORE = [
  { module: 'account', table: 'users', column: 'id', label: { en: 'Account: Discord ID, name, avatar, sign-in dates' } },
  { module: 'account', table: 'profiles', column: 'user_id', label: { en: 'Profile: bio, color, links' } },
  { module: 'levels', table: 'levels', column: 'user_id', label: { en: 'Activity: XP, level, number of messages' } },
  { module: 'moderation', table: 'mod_actions', column: 'user_id', onDelete: 'keep', hide: ['mod_id'], label: { en: 'Moderation record: warnings, timeouts, kicks, bans, with the reason' }, keep: { en: 'the safety of the community' } },
  { module: 'account', table: 'departures', column: 'user_id', label: { en: 'The date you left the server, to erase your data later' } },
  { module: 'moderation', table: 'temp_bans', column: 'user_id', onDelete: 'keep', label: { en: 'When your temporary ban ends' }, keep: { en: 'the safety of the community' } },
  { module: 'account', table: 'member_prefs', column: 'user_id', label: { en: 'Your choices in /settings: language, simple text' } },
  { module: 'essentials', table: 'afk', column: 'user_id', label: { en: 'Your away message' } },
  { module: 'site', table: 'posts', column: 'author_id', onDelete: 'anonymize', label: { en: 'News posts you wrote' } },
  { module: 'embeds', table: 'embeds', column: 'created_by', onDelete: 'anonymize', label: { en: 'Embeds you created' } },
];

const columnsOf = (table) => (SAFE.test(table) ? all(`PRAGMA table_info(${table})`).map((c) => c.name) : []);

// Called when an installed module loads. It stays registered after an uninstall, because the tables stay too.
export function registerUserData(module, list = []) {
  run('DELETE FROM user_data WHERE module = ?', module);
  for (const d of list) {
    if (!SAFE.test(d.table) || !SAFE.test(d.column) || !columnsOf(d.table).includes(d.column)) throw new Error(`userData: no column ${d.table}.${d.column}`);
    run('INSERT OR REPLACE INTO user_data (module, tbl, col, on_delete, label) VALUES (?, ?, ?, ?, ?)', module, d.table, d.column, d.onDelete ?? 'delete', JSON.stringify({ ...d.label, hide: d.hide ?? [], keep: d.keep }));
  }
}

function registry() {
  const declared = all('SELECT module, tbl, col, on_delete, label FROM user_data').map((r) => {
    const { hide, keep, ...label } = JSON.parse(r.label);
    return { module: r.module, table: r.tbl, column: r.col, onDelete: r.on_delete, label, hide, keep };
  }).filter((d) => columnsOf(d.table).includes(d.column));
  const known = new Set([...CORE, ...declared].map((d) => d.table));
  // Modules written before this declaration existed: any table with a user_id column counts.
  const guessed = all("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT IN ('sessions')").map((r) => r.name)
    .filter((t) => !known.has(t) && columnsOf(t).includes('user_id')).map((table) => ({ module: table, table, column: 'user_id', label: { en: table } }));
  return [...CORE, ...declared, ...guessed];
}

// A copy of everything we hold about someone.
export function exportUser(userId) {
  return {
    exportedAt: new Date().toISOString(),
    site: config.PUBLIC_URL,
    userId,
    data: registry().map((d) => ({
      module: d.module,
      about: d.label,
      rows: all(`SELECT * FROM ${d.table} WHERE ${d.column} = ?`, userId).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !d.hide?.includes(k)))),
    })).filter((d) => d.rows.length),
  };
}

// Erases someone. With `guildId`, only what belongs to that server (they left it). Returns what had to be kept.
export function eraseUser(userId, guildId = null) {
  const kept = [];
  tx(() => {
    for (const d of registry().reverse()) {
      const scoped = guildId && columnsOf(d.table).includes('guild_id');
      if (guildId && !scoped && guildId !== config.mainGuild) continue;
      const where = `${d.column} = ?${scoped ? ' AND guild_id = ?' : ''}`;
      const args = scoped ? [userId, guildId] : [userId];
      if (d.onDelete === 'keep') {
        if (get(`SELECT 1 FROM ${d.table} WHERE ${where} LIMIT 1`, ...args)) kept.push({ about: d.label, why: d.keep });
      } else if (d.onDelete === 'anonymize') run(`UPDATE ${d.table} SET ${d.column} = '0' WHERE ${where}`, ...args);
      else run(`DELETE FROM ${d.table} WHERE ${where}`, ...args);
    }
  });
  forgetPrefs(userId);
  for (const m of modules) m.onErase?.(userId, guildId);
  return kept;
}

// Erases everything about a server, members included. Never the main one.
export function eraseGuild(guildId) {
  if (guildId === config.mainGuild) throw new Error('the main server cannot be erased');
  tx(() => {
    run('PRAGMA defer_foreign_keys = ON');
    const tables = all("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => r.name).filter((t) => SAFE.test(t)).map((name) => ({ name, columns: columnsOf(name) }));
    const scoped = tables.filter((t) => t.columns.includes('guild_id'));
    for (const t of scoped) run(`DELETE FROM ${t.name} WHERE guild_id = ?`, guildId);
    // Rows that only name their parent, like the votes of a poll (poll_id -> polls).
    for (const t of tables.filter((x) => !scoped.includes(x))) for (const c of t.columns) {
      const parent = c.endsWith('_id') && scoped.find((p) => p.name === `${c.slice(0, -3)}s` && p.columns.includes('id'));
      if (parent) run(`DELETE FROM ${t.name} WHERE ${c} NOT IN (SELECT id FROM ${parent.name})`);
    }
  });
  forgetGuild(guildId);
}

// "Uninstall and erase": drops the module's tables, settings and posts.
export function eraseModule(name) {
  tx(() => {
    // Table names are read back from the schema and only the ones this module declared or is named after go.
    const tables = new Set(all('SELECT DISTINCT tbl FROM user_data WHERE module = ?', name).map((r) => r.tbl));
    for (const t of findModule(name)?.tables ?? []) tables.add(t);
    const mine = all("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => r.name).filter((t) => tables.has(t) && SAFE.test(t) && !CORE.some((c) => c.table === t));
    for (const t of mine) execSchema(`DROP TABLE ${t}`);
    for (const t of ['module_config', 'module_posts', 'module_migrations', 'user_data']) run(`DELETE FROM ${t} WHERE module = ?`, name);
  });
  forgetStates();
}

// ---- Retention -----------------------------------------------------------------
// The tables that belong to this server and whose rows can be erased.
const erasable = (guildId) => registry().filter((d) => d.onDelete !== 'keep' && d.table !== 'departures').map((d) => ({ ...d, scoped: columnsOf(d.table).includes('guild_id') })).filter((d) => d.scoped || guildId === config.mainGuild);
const known = (userId, guildId) => erasable(guildId).some((d) => get(`SELECT 1 FROM ${d.table} WHERE ${d.column} = ?${d.scoped ? ' AND guild_id = ?' : ''} LIMIT 1`, ...(d.scoped ? [userId, guildId] : [userId])));

// People who left while the bot was offline: their data would otherwise stay forever.
async function findDepartures(guildId) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild || guild.members.cache.size < guild.memberCount * 0.95) return; // the member list is not complete
  const ids = new Set();
  for (const d of erasable(guildId)) for (const r of all(`SELECT DISTINCT ${d.column} AS id FROM ${d.table}${d.scoped ? ' WHERE guild_id = ?' : ''}`, ...(d.scoped ? [guildId] : []))) ids.add(r.id);
  for (const id of ids) if (/^\d{17,20}$/.test(id) && !guild.members.cache.has(id)) run('INSERT OR IGNORE INTO departures (guild_id, user_id, left_at) VALUES (?, ?, ?)', guildId, id, now());
}

export async function applyRetention() {
  const { leaveDays, modDays } = siteSettings();
  if (modDays) run('DELETE FROM mod_actions WHERE created_at < ?', now() - modDays * DAY);
  if (!leaveDays) return;
  for (const g of config.guilds) await findDepartures(g);
  for (const { guild_id, user_id } of all('SELECT guild_id, user_id FROM departures WHERE left_at < ?', now() - leaveDays * DAY)) {
    // An owner or admin listed in .env may use the site without being in the server.
    if (!config.ADMIN_USER_IDS.includes(user_id) && !client.guilds.cache.get(guild_id)?.members.cache.has(user_id)) eraseUser(user_id, guild_id);
    run('DELETE FROM departures WHERE guild_id = ? AND user_id = ?', guild_id, user_id);
  }
}

export function startRetention() {
  client.on('guildMemberRemove', (m) => {
    if (config.guilds.includes(m.guild.id) && known(m.id, m.guild.id)) run('INSERT OR REPLACE INTO departures (guild_id, user_id, left_at) VALUES (?, ?, ?)', m.guild.id, m.id, now());
  });
  client.on('guildMemberAdd', (m) => run('DELETE FROM departures WHERE guild_id = ? AND user_id = ?', m.guild.id, m.id));
  const go = () => applyRetention().catch((e) => console.warn(`Retention: ${e.message}`));
  setTimeout(go, 5 * 60_000).unref();
  setInterval(go, 12 * 3600_000).unref();
}

// ---- The policy ----------------------------------------------------------------
// The page older versions wrote at install time. If the owner never edited it, the generated text replaces it.
const OLD_PAGES = new Set([
  'a43a7972119969cb60cd8e0ae75445bdf642cf0272d1d824774bf9cd9683532c',
  '2f82de89d38fa4ff2c1107fae7b7ec62a19528f979bff4c2db398cf3ee6a95b8',
  '4f718c145916cb967309e28cc35bec1fe8d630755b217e12cbd23647a08ac064',
  'b1087bdee4c0a7786e37c12774791891dec7c273bb704f05b7864329d32f8880',
  'f71e932bf543b173ddbc657ab3b5169fd35e393b1c8a896d283905256f69d21b',
]);
export const isOldDefaultPage = (body) => OLD_PAGES.has(createHash('sha256').update(body.replaceAll('\r\n', '\n')).digest('hex'));

// Modules that send something to a service other than Discord say so in `thirdParties`.
export function policyData() {
  const on = modules.filter((m) => config.guilds.some((g) => getModule(g, m).enabled));
  const names = new Set(on.map((m) => m.name));
  const builtin = new Set(['account', 'site', 'embeds']);
  const active = (d) => builtin.has(d.module) || names.has(d.module) || !!get(`SELECT 1 FROM ${d.table} LIMIT 1`);
  return { stored: registry().filter(active), thirdParties: on.flatMap((m) => m.thirdParties ?? []), logs: on.some((m) => ['logging', 'logs'].includes(m.name)), title: (n) => findModule(n)?.title };
}

// The page in one language.
export const policy = (lang) => inLocale(lang, policyText);
function policyText() {
  const s = siteSettings();
  const { stored, thirdParties, logs } = policyData();
  const invite = s.inviteUrl ? `[Discord](${s.inviteUrl})` : 'Discord';
  const contact = [s.privacyOfficer, s.privacyEmail && `[${s.privacyEmail}](mailto:${s.privacyEmail})`].filter(Boolean).join(', ');
  const kept = stored.filter((d) => d.onDelete === 'keep');
  const out = [];
  if (s.privacyExtra.trim()) out.push(s.privacyExtra.trim());
  out.push(tr('**{name}** is a Discord community. This page says what our bot and this website know about you, why, for how long, and how to get it or erase it. It is generated from the features that are turned on.', { name: s.name }));
  out.push(`## ${tr('Who is responsible')}\n${contact
    ? tr('The person in charge of the protection of personal information is {contact}.', { contact })
    : tr('The owner of the server is in charge of the protection of personal information. Write to the staff on {invite}.', { invite })}`);
  out.push(`## ${tr('What we keep')}\n${stored.map((d) => `- ${tr(d.label)}`).join('\n')}`);
  if (logs) out.push(tr('Our server also writes activity logs in private Discord channels that only the staff can read: joins and leaves, role changes, voice channel activity, and the text of edited or deleted messages. They are used for safety and moderation, and live on Discord.'));
  out.push(`## ${tr('Why')}\n${tr('Only to run the features you use and to keep the community safe. No ads, no profiling, no automated decision about you with a legal effect, no sale of data. This website has no trackers and no analytics.')}`);
  out.push(`## ${tr('Cookies')}\n${tr('Two, both needed for sign-in: your session (30 days) and a security code that lasts ten minutes while you sign in. Your language and theme are remembered in your browser and never sent to us.')}`);
  out.push(`## ${tr('How long')}\n${[
    s.leaveDays ? tr('If you leave the server, your data is erased after {days} days.', { days: s.leaveDays }) : tr('Until you erase it, or until it is no longer useful.'),
    s.modDays ? tr('Moderation records are erased after {days} days.', { days: s.modDays }) : '',
    config.BACKUP_KEEP ? tr('Backups may keep a copy for {days} more days, then they are replaced.', { days: config.BACKUP_KEEP }) : '',
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  if (config.TRIAL_DAYS) out.push(tr('This bot can also be tried on other servers for {days} days. When it leaves one, everything about that server and its members is erased.', { days: config.TRIAL_DAYS }));
  out.push(`## ${tr('Who else sees it')}\n${[
    tr('**Discord** (Discord Inc., United States) carries every message and handles the sign-in. Its own [privacy policy](https://discord.com/privacy) applies.'),
    s.dataLocation ? tr('Our database is on this server: {place}.', { place: s.dataLocation }) : '',
    ...thirdParties.map((p) => tr(p)),
    tr('Your data can therefore be processed outside Quebec and Canada.'),
    config.ANNOUNCE_INSTANCE ? tr("When this site was first set up, it told the makers of GuildOP that it exists: the server's name, its number of members and the version. Nothing about any member.") : '',
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  out.push(`## ${tr('Your rights')}\n${[
    tr('**Get a copy or erase your data**: type `/privacy` in our Discord server, or use [your profile](/me) on this site. It is immediate and free.'),
    tr('**Correct** your profile yourself, or ask us to correct anything else.'),
    tr('**Withdraw your consent** at any time by erasing your data or leaving the server.'),
    kept.length ? tr('Kept even after you ask for erasure: {list}.', { list: kept.map((d) => `${tr(d.label)} (${tr('for {why}', { why: tr(d.keep ?? { en: 'the safety of the community' }) })})`).join('; ') }) : '',
    tr("We answer other requests within 30 days. If you are not satisfied, you can complain to the [Commission d'accès à l'information du Québec](https://www.cai.gouv.qc.ca)."),
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  out.push(`## ${tr('Under 14')}\n${tr('In Quebec, a parent must consent for a child under 14. Discord itself is not open to children under 13. If your child under 14 used this site without your consent, write to us and we erase the data.')}`);
  return { slug: 'privacy', title: tr('Privacy'), body: out.join('\n\n'), updated_at: null };
}

// ---- Admin overview --------------------------------------------------------------
export const privacyStatus = () => {
  const s = siteSettings();
  return {
    checks: {
      officer: !!(s.privacyOfficer && s.privacyEmail),
      location: !!s.dataLocation,
      retention: s.leaveDays > 0 && s.modDays > 0,
      command: config.guilds.every((g) => getModule(g, findModule('privacy')).enabled),
      https: config.PUBLIC_URL.startsWith('https://'),
    },
    stored: policyData().stored.map((d) => ({ module: d.module, label: d.label, onDelete: d.onDelete ?? 'delete', rows: get(`SELECT COUNT(*) AS n FROM ${d.table}`).n })),
    incidents: all('SELECT * FROM incidents ORDER BY id DESC'),
  };
};
