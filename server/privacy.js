import { createHash } from 'node:crypto';
import { all, execSchema, get, run, tx } from './db.js';
import { config } from './config.js';
import { client } from './discord.js';
import { findModule, forgetStates, getModule, modules } from './modules/index.js';
import { forgetPrefs } from './members.js';
import { siteSettings } from './settings.js';

// Everything about personal information (Quebec Law 25): what is kept, export, erasure, retention, and the
// policy text built from the modules that are really on.

const now = () => Math.floor(Date.now() / 1000);
const DAY = 86400;
const SAFE = /^[a-z][a-z0-9_]*$/;

// Where GuildOP itself keeps data about a person. `keep` rows survive an erasure request, with the reason.
const CORE = [
  { module: 'account', table: 'users', column: 'id', label: { en: 'Account: Discord ID, name, avatar, sign-in dates', fr: 'Compte : identifiant Discord, nom, avatar, dates de connexion' } },
  { module: 'account', table: 'profiles', column: 'user_id', label: { en: 'Profile: bio, color, links', fr: 'Profil : bio, couleur, liens' } },
  { module: 'levels', table: 'levels', column: 'user_id', label: { en: 'Activity: XP, level, number of messages', fr: "Activité : XP, niveau, nombre de messages" } },
  { module: 'moderation', table: 'mod_actions', column: 'user_id', onDelete: 'keep', hide: ['mod_id'], label: { en: 'Moderation record: warnings, timeouts, kicks, bans, with the reason', fr: 'Dossier de modération : avertissements, sourdines, expulsions, bannissements, avec la raison' }, keep: { en: 'the safety of the community', fr: 'la sécurité de la communauté' } },
  { module: 'account', table: 'departures', column: 'user_id', label: { en: 'The date you left the server, to erase your data later', fr: "La date de ton départ du serveur, pour effacer tes données ensuite" } },
  { module: 'moderation', table: 'temp_bans', column: 'user_id', onDelete: 'keep', label: { en: 'When your temporary ban ends', fr: 'La fin de ton bannissement temporaire' }, keep: { en: 'the safety of the community', fr: 'la sécurité de la communauté' } },
  { module: 'account', table: 'member_prefs', column: 'user_id', label: { en: 'Your choices in /settings: language, simple text', fr: 'Tes choix dans /settings : langue, texte simple' } },
  { module: 'essentials', table: 'afk', column: 'user_id', label: { en: 'Your away message', fr: "Ton message d'absence" } },
  { module: 'site', table: 'posts', column: 'author_id', onDelete: 'anonymize', label: { en: 'News posts you wrote', fr: 'Articles que tu as écrits' } },
  { module: 'embeds', table: 'embeds', column: 'created_by', onDelete: 'anonymize', label: { en: 'Embeds you created', fr: 'Embeds que tu as créés' } },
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
    .filter((t) => !known.has(t) && columnsOf(t).includes('user_id')).map((table) => ({ module: table, table, column: 'user_id', label: { en: table, fr: table } }));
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

export function policy(lang) {
  const s = siteSettings();
  const { stored, thirdParties, logs } = policyData();
  const fr = lang === 'fr';
  const L = (en, f) => (fr ? f : en);
  const pick = (o) => o?.[fr ? 'fr' : 'en'] ?? '';
  const invite = s.inviteUrl ? `[Discord](${s.inviteUrl})` : 'Discord';
  const contact = [s.privacyOfficer, s.privacyEmail && `[${s.privacyEmail}](mailto:${s.privacyEmail})`].filter(Boolean).join(', ');
  const kept = stored.filter((d) => d.onDelete === 'keep');
  const out = [];
  if (s.privacyExtra.trim()) out.push(s.privacyExtra.trim());
  out.push(L(
    `**${s.name}** is a Discord community. This page says what our bot and this website know about you, why, for how long, and how to get it or erase it. It is generated from the features that are turned on.`,
    `**${s.name}** est une communauté Discord. Cette page dit ce que notre bot et ce site savent de toi, pourquoi, pendant combien de temps, et comment l'obtenir ou l'effacer. Elle est générée à partir des fonctions activées.`));
  out.push(`## ${L('Who is responsible', 'Qui est responsable')}\n${contact
    ? L(`The person in charge of the protection of personal information is ${contact}.`, `La personne responsable de la protection des renseignements personnels est ${contact}.`)
    : L(`The owner of the server is in charge of the protection of personal information. Write to the staff on ${invite}.`, `Le propriétaire du serveur est responsable de la protection des renseignements personnels. Écris à l'équipe sur ${invite}.`)}`);
  out.push(`## ${L('What we keep', 'Ce que nous conservons')}\n${stored.map((d) => `- ${pick(d.label)}`).join('\n')}`);
  if (logs) out.push(L(
    'Our server also writes activity logs in private Discord channels that only the staff can read: joins and leaves, role changes, voice channel activity, and the text of edited or deleted messages. They are used for safety and moderation, and live on Discord.',
    "Notre serveur écrit aussi des journaux d'activité dans des salons Discord privés que seule l'équipe peut lire : arrivées et départs, changements de rôles, activité vocale, et le texte des messages modifiés ou supprimés. Ils servent à la sécurité et à la modération, et restent sur Discord."));
  out.push(`## ${L('Why', 'Pourquoi')}\n${L(
    'Only to run the features you use and to keep the community safe. No ads, no profiling, no automated decision about you with a legal effect, no sale of data. This website has no trackers and no analytics.',
    "Uniquement pour faire fonctionner ce que tu utilises et garder la communauté en sécurité. Aucune publicité, aucun profilage, aucune décision automatisée ayant un effet juridique, aucune vente de données. Ce site n'a ni traceur ni outil d'analyse.")}`);
  out.push(`## ${L('Cookies', 'Témoins (cookies)')}\n${L(
    'Two, both needed for sign-in: your session (30 days) and a security code that lasts ten minutes while you sign in. Your language and theme are remembered in your browser and never sent to us.',
    'Deux, tous deux nécessaires à la connexion : ta session (30 jours) et un code de sécurité valable dix minutes pendant la connexion. Ta langue et ton thème sont gardés dans ton navigateur et ne nous sont jamais envoyés.')}`);
  out.push(`## ${L('How long', 'Combien de temps')}\n${[
    s.leaveDays ? L(`If you leave the server, your data is erased after ${s.leaveDays} days.`, `Si tu quittes le serveur, tes données sont effacées après ${s.leaveDays} jours.`) : L('Until you erase it, or until it is no longer useful.', "Jusqu'à ce que tu les effaces, ou jusqu'à ce qu'elles ne soient plus utiles."),
    s.modDays ? L(`Moderation records are erased after ${s.modDays} days.`, `Les dossiers de modération sont effacés après ${s.modDays} jours.`) : '',
    config.BACKUP_KEEP ? L(`Backups may keep a copy for ${config.BACKUP_KEEP} more days, then they are replaced.`, `Les sauvegardes peuvent en garder une copie ${config.BACKUP_KEEP} jours de plus, puis elles sont remplacées.`) : '',
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  out.push(`## ${L('Who else sees it', "Qui d'autre y a accès")}\n${[
    L('**Discord** (Discord Inc., United States) carries every message and handles the sign-in. Its own [privacy policy](https://discord.com/privacy) applies.', "**Discord** (Discord Inc., États-Unis) transporte tous les messages et gère la connexion. Sa propre [politique de confidentialité](https://discord.com/privacy) s'applique."),
    s.dataLocation ? L(`Our database is on this server: ${s.dataLocation}.`, `Notre base de données est sur ce serveur : ${s.dataLocation}.`) : '',
    ...thirdParties.map((p) => pick(p)),
    L('Your data can therefore be processed outside Quebec and Canada.', 'Tes données peuvent donc être traitées hors du Québec et du Canada.'),
    config.ANNOUNCE_INSTANCE ? L("When this site was first set up, it told the makers of GuildOP that it exists: the server's name, its number of members and the version. Nothing about any member.", "Lors de son installation, ce site a signalé son existence aux créateurs de GuildOP : le nom du serveur, son nombre de membres et la version. Rien sur les membres.") : '',
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  out.push(`## ${L('Your rights', 'Tes droits')}\n${[
    L('**Get a copy or erase your data**: type `/privacy` in our Discord server, or use [your profile](/me) on this site. It is immediate and free.', '**Obtenir une copie ou effacer tes données** : écris `/privacy` sur notre serveur Discord, ou utilise [ton profil](/me) sur ce site. C\'est immédiat et gratuit.'),
    L('**Correct** your profile yourself, or ask us to correct anything else.', '**Corriger** ton profil toi-même, ou nous demander de corriger autre chose.'),
    L('**Withdraw your consent** at any time by erasing your data or leaving the server.', '**Retirer ton consentement** en tout temps en effaçant tes données ou en quittant le serveur.'),
    kept.length ? L(`Kept even after you ask for erasure: ${kept.map((d) => `${pick(d.label).toLowerCase()} (for ${pick(d.keep) || 'safety'})`).join('; ')}.`, `Conservé même après une demande d'effacement : ${kept.map((d) => `${pick(d.label).toLowerCase()} (pour ${pick(d.keep) || 'la sécurité'})`).join(' ; ')}.`) : '',
    L('We answer other requests within 30 days. If you are not satisfied, you can complain to the [Commission d\'accès à l\'information du Québec](https://www.cai.gouv.qc.ca).', "Nous répondons aux autres demandes dans les 30 jours. Si tu n'es pas satisfait, tu peux porter plainte à la [Commission d'accès à l'information du Québec](https://www.cai.gouv.qc.ca)."),
  ].filter(Boolean).map((x) => `- ${x}`).join('\n')}`);
  out.push(`## ${L('Under 14', 'Moins de 14 ans')}\n${L(
    'In Quebec, a parent must consent for a child under 14. Discord itself is not open to children under 13. If your child under 14 used this site without your consent, write to us and we erase the data.',
    "Au Québec, un parent doit consentir pour un enfant de moins de 14 ans. Discord n'est pas ouvert aux moins de 13 ans. Si ton enfant de moins de 14 ans a utilisé ce site sans ton consentement, écris-nous et nous effaçons les données.")}`);
  return { slug: 'privacy', title: L('Privacy', 'Confidentialité'), body: out.join('\n\n'), updated_at: null };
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
