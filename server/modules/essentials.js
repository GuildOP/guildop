import { ApplicationCommandType, ContextMenuCommandBuilder, PermissionFlagsBits as P, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { client } from '../discord.js';
import { inLocale, shared, tr } from '../i18n.js';
import { prefsOf, savePrefs } from '../members.js';
import { sendAs } from '../persona.js';
import { v2 } from '../v2.js';
import { commandList } from './index.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const T = (en, fr) => tr({ en, fr });
const now = () => Math.floor(Date.now() / 1000);
const slash = (name, en, fr) => new SlashCommandBuilder().setName(name).setDescription(en).setDescriptionLocalizations({ fr }).setContexts(0);
const no = (i, text) => i.reply({ content: text, flags: 64 });
const userOpt = (required) => (o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' }).setRequired(required);
const avatarAlt = (name) => T(`Avatar of ${name}`, `Photo de ${name}`);

// ---- /help -----------------------------------------------------------------------
function help(i) {
  const groups = commandList(i.guildId).map(({ mod, commands }) => ({ title: tr(mod.title), list: commands.filter((c) => !c.permission || i.memberPermissions.has(BigInt(c.permission))) })).filter((g) => g.list.length);
  const line = (c) => (c.type === 1 ? (c.id ? `</${c.name}:${c.id}>` : `\`/${c.name}\``) + ` ${c.description}` : `🖱️ **${c.name}** ${c.type === 2 ? T('(right-click a member, Apps)', '(clic droit sur un membre, Applications)') : T('(right-click a message, Apps)', '(clic droit sur un message, Applications)')}`);
  let left = 3300, hidden = 0;
  const parts = [];
  for (const g of groups) { const t = `**${g.title}**\n${g.list.map(line).join('\n')}`; if (t.length + 2 > left) { hidden += g.list.length; continue; } left -= t.length + 2; parts.push(t); }
  return i.reply(v2.msg(v2.card({ parts: [
    v2.text(`## 👋 ${T('What I can do here', 'Ce que je sais faire ici')}\n${T('You only see what you can use. Press a command to try it.', 'Tu vois seulement ce que tu peux utiliser. Appuie sur une commande pour l\'essayer.')}`), v2.sep(),
    v2.text(parts.join('\n\n') || '—'), hidden ? v2.text(`-# ${T(`And ${hidden} more: type / to see them all.`, `Et ${hidden} de plus : écris / pour tout voir.`)}`) : null] }), { ephemeral: true }));
}

// ---- /settings -------------------------------------------------------------------
const settingsCard = (userId) => {
  const p = prefsOf(userId);
  const pick = (value, label) => v2.button(`essentials:lang:${value}`, label, (p.locale ?? 'auto') === value ? 'primary' : 'secondary', (p.locale ?? 'auto') === value ? '✅' : undefined);
  return v2.msg(v2.card({ parts: [
    v2.text(`## ⚙️ ${T('Your settings', 'Tes réglages')}\n${T('Only for you, on this bot.', 'Seulement pour toi, sur ce bot.')}`), v2.sep(),
    v2.text(`**${T('Language of my private answers', 'Langue de mes réponses privées')}**`), v2.row(pick('auto', T('Like my Discord', 'Comme mon Discord')), pick('en', 'English'), pick('fr', 'Français')),
    v2.text(`**${T('Simple text', 'Texte simple')}**\n${T('Removes the bars made of symbols, which screen readers spell one by one.', "Retire les barres faites de symboles, que les lecteurs d'écran épellent un par un.")}`),
    v2.row(v2.button('essentials:simple', p.simple ? T('On. Press to turn off', 'Activé. Appuie pour désactiver') : T('Off. Press to turn on', 'Désactivé. Appuie pour activer'), p.simple ? 'success' : 'secondary'))] }), { ephemeral: true });
};

// ---- Reports ---------------------------------------------------------------------
const seen = new Map(); // what was reported, while the form is open: the author could edit or delete it meanwhile
const WHY = () => [
  { value: 'rules', label: T('Breaks the rules', 'Ne respecte pas les règles') }, { value: 'harass', label: T('Harassment or threats', 'Harcèlement ou menaces') },
  { value: 'spam', label: T('Spam or scam', 'Pourriel ou arnaque') }, { value: 'danger', label: T('Someone may be in danger', "Quelqu'un est peut-être en danger") }, { value: 'other', label: T('Something else', 'Autre chose') }];
const reportForm = (key, title) => v2.form(`essentials:report:${key}`, title, [
  { id: 'why', type: 'choice', label: T('What is wrong?', "Qu'est-ce qui ne va pas ?"), options: WHY() },
  { id: 'more', type: 'long', required: false, max: 800, label: T('Tell us more', 'Dis-nous en plus'), help: T('Only the staff reads this.', "Seule l'équipe lit ceci.") }]);
function openReport(i, cfg, target) {
  if (!cfg.reportChannel) return no(i, T('The staff has not set up reports yet.', "L'équipe n'a pas encore configuré les signalements."));
  if (target.userId === i.user.id) return no(i, T('You cannot report yourself.', 'Tu ne peux pas te signaler toi-même.'));
  if (seen.size > 500) seen.clear();
  seen.set(i.id, target);
  return i.showModal(reportForm(i.id, T('Report to the staff', "Signaler à l'équipe")));
}
const lastReport = new Map();
async function sendReport(i, cfg, key) {
  const t = seen.get(key);
  if (!t) return no(i, T('This form is too old. Start again.', 'Ce formulaire est trop vieux. Recommence.'));
  if (Date.now() - (lastReport.get(i.user.id) ?? 0) < 30_000) return no(i, T('Wait a moment before another report.', 'Attends un peu avant un autre signalement.'));
  seen.delete(key);
  const a = v2.answers(i);
  await i.deferReply({ flags: 64 });
  const ch = i.guild.channels.cache.get(cfg.reportChannel);
  const sent = ch?.isTextBased() && await shared(() => ch.send(v2.msg(v2.card({ color: a.why === 'danger' ? 0xf23f43 : 0xf0b232, parts: [
    cfg.reportPing ? v2.text(`<@&${cfg.reportPing}>`) : null,
    v2.text(`## 🚨 ${T('Report', 'Signalement')} · ${WHY().find((w) => w.value === a.why)?.label ?? ''}\n**${T('About', 'Au sujet de')}** <@${t.userId}> (\`${t.userId}\`)\n**${T('From', 'De')}** ${i.user}${t.url ? '' : ` · ${i.channel}`}`),
    a.more ? v2.text(`**${T('Details', 'Détails')}**\n${a.more}`) : null,
    t.url ? v2.text(`**${T('Message', 'Message')}**\n${t.text ? t.text.slice(0, 1000).split('\n').map((l) => `> ${l}`).join('\n') : `> *${T('no text', 'aucun texte')}*`}${t.files ? `\n-# ${t.files} ${T('file(s)', 'fichier(s)')}` : ''}`) : null,
    v2.row(v2.button('essentials:handled', T('I take care of it', "Je m'en occupe"), 'success', '🙋'), t.url ? v2.button(t.url, T('See the message', 'Voir le message')) : null)] }), { roles: cfg.reportPing ? [cfg.reportPing] : [] })).catch(() => null))();
  if (!sent) return i.editReply(T('The staff channel is not reachable. Write to an admin.', "Le salon de l'équipe est inaccessible. Écris à un admin."));
  lastReport.set(i.user.id, Date.now());
  if (lastReport.size > 2000) lastReport.clear();
  return i.editReply(`✅ ${T('Sent to the staff. The other person is not told.', "Envoyé à l'équipe. L'autre personne n'est pas avertie.")}`);
}

// ---- /say ------------------------------------------------------------------------
async function say(i, channelId) {
  const channel = i.guild.channels.cache.get(channelId);
  if (!channel?.isTextBased() || !channel.permissionsFor(i.member).has([P.ViewChannel, P.SendMessages])) return no(i, T('You cannot write in that channel.', 'Tu ne peux pas écrire dans ce salon.'));
  if (!channel.permissionsFor(i.guild.members.me).has([P.ViewChannel, P.SendMessages])) return no(i, T('I cannot write in that channel.', 'Je ne peux pas écrire dans ce salon.'));
  const a = v2.answers(i);
  if (a.name && !channel.permissionsFor(i.guild.members.me).has(P.ManageWebhooks)) return no(i, T('To use another name I need Manage Webhooks.', 'Pour prendre un autre nom, il me faut Gérer les webhooks.'));
  await i.deferReply({ flags: 64 });
  const file = a.file?.[0];
  const name = file && file.name.replace(/[^\w.-]/g, '_');
  const files = file ? [{ attachment: file.url, name }] : [];
  // The bot mentions what the person could mention.
  const loud = channel.permissionsFor(i.member).has(P.MentionEveryone);
  const allowedMentions = { parse: loud ? ['users', 'roles', 'everyone'] : ['users'] };
  const isImage = file && /^image\//.test(file.type ?? '');
  const payload = a.look === 'card'
    ? { ...v2.msg(v2.card({ color: v2.hex(a.color), parts: [v2.text(a.text), isImage ? v2.gallery(`attachment://${name}`) : null] })), files: isImage ? files : [], allowedMentions }
    : { content: a.text.slice(0, 2000), files, allowedMentions };
  const sent = await sendAs(channel, payload, { name: a.name?.trim() });
  return i.editReply(`✅ ${sent.url ?? channel}`);
}

// ---- Away ------------------------------------------------------------------------
const told = new Map(); // channel:member -> when it was last said, so a busy talk is not flooded

const COMMANDS = [
  ['help', { data: slash('help', 'What this bot can do for you', 'Ce que ce bot peut faire pour toi').setNameLocalizations({ fr: 'aide' }), execute: help }],
  ['settings', { data: slash('settings', 'Your language and reading comfort', 'Ta langue et ton confort de lecture').setNameLocalizations({ fr: 'réglages' }), execute: (i) => i.reply(settingsCard(i.user.id)) }],
  ['info', { data: slash('userinfo', 'Who someone is on this server', "Qui est quelqu'un sur ce serveur").addUserOption(userOpt(false)), execute: (i) => userInfo(i, i.options.getUser('user') ?? i.user) }],
  ['info', { data: slash('serverinfo', 'About this server', 'À propos de ce serveur'), execute: serverInfo }],
  ['info', { data: slash('avatar', 'See a profile picture in full size', 'Voir une photo de profil en grand').addUserOption(userOpt(false)), execute: avatar }],
  ['afk', { data: slash('afk', 'Tell people you are away when they mention you', "Dire que tu es absent quand on te mentionne").addStringOption((o) => o.setName('reason').setDescription('Why, or when you are back').setDescriptionLocalizations({ fr: 'Pourquoi, ou quand tu reviens' }).setMaxLength(150)), execute: goAway }],
  ['report', { data: slash('report', 'Tell the staff about someone, in private', "Parler de quelqu'un à l'équipe, en privé").setNameLocalizations({ fr: 'signaler' }).addUserOption(userOpt(true)), execute: (i, { cfg }) => openReport(i, cfg, { userId: i.options.getUser('user').id }) }],
  ['report', { data: new ContextMenuCommandBuilder().setName('Report message').setNameLocalizations({ fr: 'Signaler le message' }).setType(ApplicationCommandType.Message).setContexts(0),
    execute: (i, { cfg }) => openReport(i, cfg, { userId: i.targetMessage.author.id, url: i.targetMessage.url, text: i.targetMessage.content, files: i.targetMessage.attachments.size }) }],
  ['say', { data: slash('say', 'Write a message as the bot', 'Écrire un message avec le bot').setDefaultMemberPermissions(P.ManageGuild).addChannelOption((o) => o.setName('channel').setDescription('Where (empty = here)').setDescriptionLocalizations({ fr: 'Où (vide = ici)' }).addChannelTypes(0, 5, 10, 11, 12)),
    execute: (i) => i.showModal(v2.form(`essentials:say:${(i.options.getChannel('channel') ?? i.channel).id}`, T('Write as the bot', 'Écrire avec le bot'), [
      { id: 'text', type: 'long', max: 3500, label: T('Message', 'Message'), help: T('Discord formatting works: **bold**, # title', 'La mise en forme Discord fonctionne : **gras**, # titre') },
      { id: 'look', type: 'choice', value: 'text', label: T('Look', 'Apparence'), options: [{ value: 'text', label: T('Plain message', 'Message simple') }, { value: 'card', label: T('Card with a color', 'Carte avec une couleur') }] },
      { id: 'color', type: 'color', required: false, value: '#5865f2', label: T('Color of the card', 'Couleur de la carte') },
      { id: 'name', type: 'short', required: false, max: 80, label: T('Another name (optional)', 'Un autre nom (optionnel)'), help: T('Example: City hall, The mechanic', 'Exemple : La mairie, Le mécano') },
      { id: 'file', type: 'file', required: false, types: ['image'], label: T('Picture (optional)', 'Image (optionnel)') }])) }],
];

function userInfo(i, user) {
  const m = i.guild.members.cache.get(user.id);
  const roles = m ? [...m.roles.cache.values()].filter((r) => r.id !== i.guildId).sort((a, b) => b.position - a.position) : [];
  const cases = i.memberPermissions.has(P.ModerateMembers) ? get('SELECT COUNT(*) AS n FROM mod_actions WHERE guild_id = ? AND user_id = ?', i.guildId, user.id).n : null;
  const at = (ms) => `<t:${Math.floor(ms / 1000)}:D> (<t:${Math.floor(ms / 1000)}:R>)`;
  return i.reply(v2.msg(v2.card({ color: m?.displayColor || 0x5865f2, parts: [
    v2.section(`## ${m?.displayName ?? user.displayName}\n${user} · \`${user.username}\`${user.bot ? ' · 🤖' : ''}\n-# ${user.id}`, v2.thumb(user.displayAvatarURL({ size: 256 }), avatarAlt(user.username))), v2.sep(),
    v2.text([`**${T('Account made', 'Compte créé')}** ${at(user.createdTimestamp)}`, m?.joinedTimestamp ? `**${T('Joined', 'Arrivée')}** ${at(m.joinedTimestamp)}` : `*${T('Not on this server.', "N'est pas sur ce serveur.")}*`, m?.premiumSinceTimestamp ? `**${T('Boosting since', 'Boost depuis')}** ${at(m.premiumSinceTimestamp)}` : null, cases === null ? null : `**${T('Moderation cases', 'Dossiers de modération')}** ${cases}`].filter(Boolean).join('\n')),
    roles.length ? v2.text(`**${T('Roles', 'Rôles')}** (${roles.length})\n${roles.slice(0, 20).join(' ')}${roles.length > 20 ? ' …' : ''}`) : null] }), { ephemeral: true }));
}

function serverInfo(i) {
  const g = i.guild;
  const n = (types) => g.channels.cache.filter((c) => types.includes(c.type)).size;
  const head = `## ${g.name}\n${g.description ?? ''}`;
  return i.reply(v2.msg(v2.card({ parts: [
    g.iconURL() ? v2.section(head, v2.thumb(g.iconURL({ size: 256 }), T('Icon of the server', 'Icône du serveur'))) : v2.text(head), v2.sep(),
    v2.text([`**${T('Members', 'Membres')}** ${g.memberCount}`, `**${T('Made', 'Créé')}** <t:${Math.floor(g.createdTimestamp / 1000)}:D> (<t:${Math.floor(g.createdTimestamp / 1000)}:R>)`, `**${T('Owner', 'Propriétaire')}** <@${g.ownerId}>`,
      `**${T('Channels', 'Salons')}** ${n([0, 5])} ${T('text', 'textuels')} · ${n([2, 13])} ${T('voice', 'vocaux')} · ${n([15, 16])} forums`, `**${T('Roles', 'Rôles')}** ${g.roles.cache.size - 1} · **${T('Emojis', 'Émojis')}** ${g.emojis.cache.size}`,
      `**Boosts** ${g.premiumSubscriptionCount ?? 0} · ${T('level', 'niveau')} ${g.premiumTier}`].join('\n')),
    g.bannerURL() ? v2.gallery({ url: g.bannerURL({ size: 1024 }), alt: T('Banner of the server', 'Bannière du serveur') }) : null] }), { ephemeral: true }));
}

function avatar(i) {
  const user = i.options.getUser('user') ?? i.user;
  const m = i.guild.members.cache.get(user.id);
  const usual = user.displayAvatarURL({ size: 1024 }), here = m?.avatarURL({ size: 1024 });
  return i.reply(v2.msg(v2.card({ color: m?.displayColor || 0x5865f2, parts: [v2.text(`### ${m?.displayName ?? user.displayName}`), v2.gallery({ url: here ?? usual, alt: avatarAlt(user.username) }), v2.row(v2.button(usual, T('Open', 'Ouvrir')), here ? v2.button(here, T('The one of this server', 'Celle de ce serveur')) : null)] }), { ephemeral: true }));
}

function goAway(i) {
  const reason = i.options.getString('reason') ?? '';
  run('INSERT OR REPLACE INTO afk (guild_id, user_id, reason, since) VALUES (?, ?, ?, ?)', i.guildId, i.user.id, reason, now());
  away.set(`${i.guildId}:${i.user.id}`, true);
  return no(i, `💤 ${T('You are away. It ends by itself when you write a message.', "Tu es absent. Ça se termine tout seul quand tu écris un message.")}`);
}
// Who is away, in memory: this is asked for every message.
const away = new Map(all('SELECT guild_id, user_id FROM afk').map((r) => [`${r.guild_id}:${r.user_id}`, true]));

export default {
  name: 'essentials',
  memberLanguage: true,
  // Its commands depend on the settings, but one the owner wrote with the same name still wins.
  givesWay: true,
  title: { en: 'Everyday commands', fr: 'Commandes de tous les jours' },
  description: { en: '/help, /settings, /userinfo, /serverinfo, /avatar, /afk, /report and /say. Turn off the ones you do not want.', fr: '/help, /settings, /userinfo, /serverinfo, /avatar, /afk, /report et /say. Désactive celles que tu ne veux pas.' },
  botPermissions: ['Manage Webhooks'],
  schema: z.object({
    help: z.boolean().default(true), settings: z.boolean().default(true), info: z.boolean().default(true), afk: z.boolean().default(true), say: z.boolean().default(true),
    report: z.boolean().default(true), reportChannel: snowflake.nullable().default(null), reportPing: snowflake.nullable().default(null),
  }),
  fields: [
    { type: 'group', label: { en: 'Commands', fr: 'Commandes' } },
    { key: 'help', type: 'bool', label: { en: '/help: what the bot can do', fr: '/help : ce que le bot sait faire' } },
    { key: 'settings', type: 'bool', label: { en: '/settings: each member picks their language and simple text', fr: '/settings : chaque membre choisit sa langue et le texte simple' } },
    { key: 'info', type: 'bool', label: { en: '/userinfo, /serverinfo, /avatar', fr: '/userinfo, /serverinfo, /avatar' } },
    { key: 'afk', type: 'bool', label: { en: '/afk: say you are away', fr: '/afk : dire que tu es absent' } },
    { key: 'say', type: 'bool', label: { en: '/say: write as the bot (Manage Server only)', fr: '/say : écrire avec le bot (Gérer le serveur seulement)' } },
    { type: 'group', label: { en: 'Reports', fr: 'Signalements' }, help: { en: 'Members report someone with /report, or a message with a right-click, then Apps.', fr: 'Les membres signalent quelqu\'un avec /report, ou un message avec un clic droit, puis Applications.' } },
    { key: 'report', type: 'bool', label: { en: 'Members can report to the staff', fr: "Les membres peuvent signaler à l'équipe" } },
    { key: 'reportChannel', type: 'channel', label: { en: 'Staff channel that receives the reports', fr: "Salon de l'équipe qui reçoit les signalements" } },
    { key: 'reportPing', type: 'role', label: { en: 'Role to ping (optional)', fr: 'Rôle à mentionner (optionnel)' } },
  ],
  dynamicCommands: (cfg) => COMMANDS.filter(([key]) => cfg[key]).map(([, c]) => c),
  onErase(userId, guildId) { for (const k of [...away.keys()]) if (k.endsWith(`:${userId}`) && (!guildId || k.startsWith(`${guildId}:`))) away.delete(k); },
  events: {
    async messageCreate({ cfg, guildId }, m) {
      if (!cfg.afk || m.author.bot || !away.size) return;
      const me = `${guildId}:${m.author.id}`;
      const row = away.has(me) && get('SELECT since FROM afk WHERE guild_id = ? AND user_id = ?', guildId, m.author.id);
      // A few seconds of grace: /afk is often followed by a goodbye.
      if (row && now() - row.since > 15) {
        away.delete(me);
        run('DELETE FROM afk WHERE guild_id = ? AND user_id = ?', guildId, m.author.id);
        await m.reply({ content: `👋 ${T('Welcome back!', 'Content de te revoir !')}`, allowedMentions: { repliedUser: false } }).then((x) => setTimeout(() => x.delete().catch(() => {}), 6000).unref()).catch(() => {});
      }
      const lines = [];
      for (const u of m.mentions.users.values()) {
        const key = `${m.channelId}:${u.id}`;
        if (u.id === m.author.id || !away.has(`${guildId}:${u.id}`) || Date.now() - (told.get(key) ?? 0) < 60_000) continue;
        const r = get('SELECT reason, since FROM afk WHERE guild_id = ? AND user_id = ?', guildId, u.id);
        if (!r) continue;
        if (told.size > 2000) told.clear();
        told.set(key, Date.now());
        lines.push(`💤 **${m.guild.members.cache.get(u.id)?.displayName ?? u.username}** ${T('is away', 'est absent')} (<t:${r.since}:R>)${r.reason ? `: ${r.reason}` : ''}`);
      }
      if (lines.length) await m.reply({ content: lines.slice(0, 5).join('\n').slice(0, 2000), allowedMentions: { parse: [], repliedUser: false } }).catch(() => {});
    },
  },
  async interactions(i, { cfg, args: [what, arg] }) {
    if (what === 'lang' && ['auto', 'en', 'fr'].includes(arg)) {
      savePrefs(i.user.id, { locale: arg === 'auto' ? null : arg });
      return i.update(inLocale(arg === 'auto' ? (String(i.locale).startsWith('fr') ? 'fr' : 'en') : arg, () => settingsCard(i.user.id)));
    }
    if (what === 'simple') { savePrefs(i.user.id, { simple: prefsOf(i.user.id).simple ? 0 : 1 }); return i.update(settingsCard(i.user.id)); }
    if (what === 'report' && i.isModalSubmit()) return sendReport(i, cfg, arg);
    if (what === 'handled') {
      if (!i.memberPermissions.has(P.ModerateMembers)) return no(i, T('Staff only.', "Réservé à l'équipe."));
      // The same card without its first button, and who took it.
      const parts = i.message.components[0].components.filter((c) => c.type === 10).map((c) => v2.text(c.content));
      const link = i.message.components[0].components.filter((c) => c.type === 1).flatMap((r) => r.components).find((b) => b.url)?.url;
      return i.update(shared(() => v2.msg(v2.card({ color: 0x23a559, parts: [...parts, v2.text(`✅ ${T('Taken care of by', 'Pris en charge par')} ${i.user} · <t:${now()}:R>`), link ? v2.row(v2.button(link, T('See the message', 'Voir le message'))) : null] })))());
    }
    if (what === 'say' && i.isModalSubmit()) {
      if (!i.memberPermissions.has(P.ManageGuild)) return no(i, T('You cannot do that.', 'Tu ne peux pas faire cela.'));
      return say(i, arg);
    }
  },
};
