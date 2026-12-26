import { ApplicationCommandType, ContextMenuCommandBuilder, PermissionFlagsBits as P, SlashCommandBuilder, StringSelectMenuBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { client } from '../discord.js';
import { config } from '../config.js';
import { inLocale, shared, speak, tr } from '../i18n.js';
import { languages } from '../locales.js';
import { prefsOf, savePrefs } from '../members.js';
import { sendAs } from '../persona.js';
import { trialButtons, trialEnds } from '../trial.js';
import { v2 } from '../v2.js';
import { commandList } from './index.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const now = () => Math.floor(Date.now() / 1000);
const slash = (name, about) => new SlashCommandBuilder().setName(name).setDescription(about).setContexts(0);
const no = (i, text) => i.reply({ content: text, flags: 64 });
const userOpt = (required) => (o) => o.setName('user').setDescription('Member').setRequired(required);
const avatarAlt = (name) => tr('Avatar of {name}', { name });

// ---- /help -----------------------------------------------------------------------
function help(i) {
  const groups = commandList(i.guildId).map(({ mod, commands }) => ({ title: tr(mod.title), list: commands.filter((c) => !c.permission || i.memberPermissions.has(BigInt(c.permission))) })).filter((g) => g.list.length);
  const line = (c) => (c.type === 1 ? (c.id ? `</${c.name}:${c.id}>` : `\`/${c.name}\``) + ` ${c.description}` : `🖱️ **${c.name}** ${c.type === 2 ? tr('(right-click a member, Apps)') : tr('(right-click a message, Apps)')}`);
  let left = 3300, hidden = 0;
  const parts = [];
  for (const g of groups) { const t = `**${g.title}**\n${g.list.map(line).join('\n')}`; if (t.length + 2 > left) { hidden += g.list.length; continue; } left -= t.length + 2; parts.push(t); }
  return i.reply(v2.msg(v2.card({ parts: [
    v2.text(`## 👋 ${tr('What I can do here')}\n${tr('You only see what you can use. Press a command to try it.')}`), v2.sep(),
    v2.text(parts.join('\n\n') || '—'), hidden ? v2.text(`-# ${tr('And {hidden} more: type / to see them all.', { hidden })}`) : null,
    ...(config.isTrial(i.guildId) ? [v2.sep(), v2.text(tr('The trial ends {when}', { when: `<t:${trialEnds(i.guildId)}:R>` })), trialButtons()] : [])] }), { ephemeral: true }));
}

// ---- /settings -------------------------------------------------------------------
const settingsCard = (userId) => {
  const p = prefsOf(userId);
  const option = (value, label) => ({ value, label, default: (p.locale ?? 'auto') === value });
  const list = new StringSelectMenuBuilder().setCustomId('essentials:lang').addOptions([option('auto', tr('Like my Discord')), ...[...languages.values()].slice(0, 24).map((l) => option(l.code, l.name))]);
  return v2.msg(v2.card({ parts: [
    v2.text(`## ⚙️ ${tr('Your settings')}\n${tr('Only for you, on this bot.')}`), v2.sep(),
    v2.text(`**${tr('Language of my private answers')}**`), v2.row(list),
    v2.text(`**${tr('Simple text')}**\n${tr('Removes the bars made of symbols, which screen readers spell one by one.')}`),
    v2.row(v2.button('essentials:simple', p.simple ? tr('On. Press to turn off') : tr('Off. Press to turn on'), p.simple ? 'success' : 'secondary'))] }), { ephemeral: true });
};

// ---- Reports ---------------------------------------------------------------------
const seen = new Map(); // what was reported, while the form is open: the author could edit or delete it meanwhile
const WHY = () => [
  { value: 'rules', label: tr('Breaks the rules') }, { value: 'harass', label: tr('Harassment or threats') },
  { value: 'spam', label: tr('Spam or scam') }, { value: 'danger', label: tr('Someone may be in danger') }, { value: 'other', label: tr('Something else') }];
const reportForm = (key, title) => v2.form(`essentials:report:${key}`, title, [
  { id: 'why', type: 'choice', label: tr('What is wrong?'), options: WHY() },
  { id: 'more', type: 'long', required: false, max: 800, label: tr('Tell us more'), help: tr('Only the staff reads this.') }]);
function openReport(i, cfg, target) {
  if (!cfg.reportChannel) return no(i, tr('The staff has not set up reports yet.'));
  if (target.userId === i.user.id) return no(i, tr('You cannot report yourself.'));
  if (seen.size > 500) seen.clear();
  seen.set(i.id, target);
  return i.showModal(reportForm(i.id, tr('Report to the staff')));
}
const lastReport = new Map();
async function sendReport(i, cfg, key) {
  const t = seen.get(key);
  if (!t) return no(i, tr('This form is too old. Start again.'));
  if (Date.now() - (lastReport.get(i.user.id) ?? 0) < 30_000) return no(i, tr('Wait a moment before another report.'));
  seen.delete(key);
  const a = v2.answers(i);
  await i.deferReply({ flags: 64 });
  const ch = i.guild.channels.cache.get(cfg.reportChannel);
  const sent = ch?.isTextBased() && await shared(() => ch.send(v2.msg(v2.card({ color: a.why === 'danger' ? 0xf23f43 : 0xf0b232, parts: [
    cfg.reportPing ? v2.text(`<@&${cfg.reportPing}>`) : null,
    v2.text(`## 🚨 ${tr('Report')} · ${WHY().find((w) => w.value === a.why)?.label ?? ''}\n**${tr('About')}** <@${t.userId}> (\`${t.userId}\`)\n**${tr('From')}** ${i.user}${t.url ? '' : ` · ${i.channel}`}`),
    a.more ? v2.text(`**${tr('Details')}**\n${a.more}`) : null,
    t.url ? v2.text(`**${tr('Message')}**\n${t.text ? t.text.slice(0, 1000).split('\n').map((l) => `> ${l}`).join('\n') : `> *${tr('no text')}*`}${t.files ? `\n-# ${t.files} ${tr('file(s)')}` : ''}`) : null,
    v2.row(v2.button('essentials:handled', tr('I take care of it'), 'success', '🙋'), t.url ? v2.button(t.url, tr('See the message')) : null)] }), { roles: cfg.reportPing ? [cfg.reportPing] : [] })).catch(() => null))();
  if (!sent) return i.editReply(tr('The staff channel is not reachable. Write to an admin.'));
  lastReport.set(i.user.id, Date.now());
  if (lastReport.size > 2000) lastReport.clear();
  return i.editReply(`✅ ${tr('Sent to the staff. The other person is not told.')}`);
}

// ---- /say ------------------------------------------------------------------------
async function say(i, channelId) {
  const channel = i.guild.channels.cache.get(channelId);
  if (!channel?.isTextBased() || !channel.permissionsFor(i.member).has([P.ViewChannel, P.SendMessages])) return no(i, tr('You cannot write in that channel.'));
  if (!channel.permissionsFor(i.guild.members.me).has([P.ViewChannel, P.SendMessages])) return no(i, tr('I cannot write in that channel.'));
  const a = v2.answers(i);
  if (a.name && !channel.permissionsFor(i.guild.members.me).has(P.ManageWebhooks)) return no(i, tr('To use another name I need Manage Webhooks.'));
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
  ['help', { data: slash('help', 'What this bot can do for you'), execute: help }],
  ['settings', { data: slash('settings', 'Your language and reading comfort'), execute: (i) => i.reply(settingsCard(i.user.id)) }],
  ['info', { data: slash('userinfo', 'Who someone is on this server').addUserOption(userOpt(false)), execute: (i) => userInfo(i, i.options.getUser('user') ?? i.user) }],
  ['info', { data: slash('serverinfo', 'About this server'), execute: serverInfo }],
  ['info', { data: slash('avatar', 'See a profile picture in full size').addUserOption(userOpt(false)), execute: avatar }],
  ['afk', { data: slash('afk', 'Tell people you are away when they mention you').addStringOption((o) => o.setName('reason').setDescription('Why, or when you are back').setMaxLength(150)), execute: goAway }],
  ['report', { data: slash('report', 'Tell the staff about someone, in private').addUserOption(userOpt(true)), execute: (i, { cfg }) => openReport(i, cfg, { userId: i.options.getUser('user').id }) }],
  ['report', { data: new ContextMenuCommandBuilder().setName('Report message').setType(ApplicationCommandType.Message).setContexts(0),
    execute: (i, { cfg }) => openReport(i, cfg, { userId: i.targetMessage.author.id, url: i.targetMessage.url, text: i.targetMessage.content, files: i.targetMessage.attachments.size }) }],
  ['say', { data: slash('say', 'Write a message as the bot').setDefaultMemberPermissions(P.ManageGuild).addChannelOption((o) => o.setName('channel').setDescription('Where (empty = here)').addChannelTypes(0, 5, 10, 11, 12)),
    execute: (i) => i.showModal(v2.form(`essentials:say:${(i.options.getChannel('channel') ?? i.channel).id}`, tr('Write as the bot'), [
      { id: 'text', type: 'long', max: 3500, label: tr('Message'), help: tr('Discord formatting works: **bold**, # title') },
      { id: 'look', type: 'choice', value: 'text', label: tr('Look'), options: [{ value: 'text', label: tr('Plain message') }, { value: 'card', label: tr('Card with a color') }] },
      { id: 'color', type: 'color', required: false, value: '#5865f2', label: tr('Color of the card') },
      { id: 'name', type: 'short', required: false, max: 80, label: tr('Another name (optional)'), help: tr('Example: City hall, The mechanic') },
      { id: 'file', type: 'file', required: false, types: ['image'], label: tr('Picture (optional)') }])) }],
];

function userInfo(i, user) {
  const m = i.guild.members.cache.get(user.id);
  const roles = m ? [...m.roles.cache.values()].filter((r) => r.id !== i.guildId).sort((a, b) => b.position - a.position) : [];
  const cases = i.memberPermissions.has(P.ModerateMembers) ? get('SELECT COUNT(*) AS n FROM mod_actions WHERE guild_id = ? AND user_id = ?', i.guildId, user.id).n : null;
  const at = (ms) => `<t:${Math.floor(ms / 1000)}:D> (<t:${Math.floor(ms / 1000)}:R>)`;
  return i.reply(v2.msg(v2.card({ color: m?.displayColor || 0x5865f2, parts: [
    v2.section(`## ${m?.displayName ?? user.displayName}\n${user} · \`${user.username}\`${user.bot ? ' · 🤖' : ''}\n-# ${user.id}`, v2.thumb(user.displayAvatarURL({ size: 256 }), avatarAlt(user.username))), v2.sep(),
    v2.text([`**${tr('Account made')}** ${at(user.createdTimestamp)}`, m?.joinedTimestamp ? `**${tr('Joined')}** ${at(m.joinedTimestamp)}` : `*${tr('Not on this server.')}*`, m?.premiumSinceTimestamp ? `**${tr('Boosting since')}** ${at(m.premiumSinceTimestamp)}` : null, cases === null ? null : `**${tr('Moderation cases')}** ${cases}`].filter(Boolean).join('\n')),
    roles.length ? v2.text(`**${tr('Roles')}** (${roles.length})\n${roles.slice(0, 20).join(' ')}${roles.length > 20 ? ' …' : ''}`) : null] }), { ephemeral: true }));
}

function serverInfo(i) {
  const g = i.guild;
  const n = (types) => g.channels.cache.filter((c) => types.includes(c.type)).size;
  const head = `## ${g.name}\n${g.description ?? ''}`;
  return i.reply(v2.msg(v2.card({ parts: [
    g.iconURL() ? v2.section(head, v2.thumb(g.iconURL({ size: 256 }), tr('Icon of the server'))) : v2.text(head), v2.sep(),
    v2.text([`**${tr('Members')}** ${g.memberCount}`, `**${tr('Made')}** <t:${Math.floor(g.createdTimestamp / 1000)}:D> (<t:${Math.floor(g.createdTimestamp / 1000)}:R>)`, `**${tr('Owner')}** <@${g.ownerId}>`,
      `**${tr('Channels')}** ${n([0, 5])} ${tr('text')} · ${n([2, 13])} ${tr('voice')} · ${n([15, 16])} forums`, `**${tr('Roles')}** ${g.roles.cache.size - 1} · **${tr('Emojis')}** ${g.emojis.cache.size}`,
      `**Boosts** ${g.premiumSubscriptionCount ?? 0} · ${tr('level')} ${g.premiumTier}`].join('\n')),
    g.bannerURL() ? v2.gallery({ url: g.bannerURL({ size: 1024 }), alt: tr('Banner of the server') }) : null] }), { ephemeral: true }));
}

function avatar(i) {
  const user = i.options.getUser('user') ?? i.user;
  const m = i.guild.members.cache.get(user.id);
  const usual = user.displayAvatarURL({ size: 1024 }), here = m?.avatarURL({ size: 1024 });
  return i.reply(v2.msg(v2.card({ color: m?.displayColor || 0x5865f2, parts: [v2.text(`### ${m?.displayName ?? user.displayName}`), v2.gallery({ url: here ?? usual, alt: avatarAlt(user.username) }), v2.row(v2.button(usual, tr('Open')), here ? v2.button(here, tr('The one of this server')) : null)] }), { ephemeral: true }));
}

function goAway(i) {
  const reason = i.options.getString('reason') ?? '';
  run('INSERT OR REPLACE INTO afk (guild_id, user_id, reason, since) VALUES (?, ?, ?, ?)', i.guildId, i.user.id, reason, now());
  away.set(`${i.guildId}:${i.user.id}`, true);
  return no(i, `💤 ${tr('You are away. It ends by itself when you write a message.')}`);
}
// Who is away, in memory: this is asked for every message.
const away = new Map(all('SELECT guild_id, user_id FROM afk').map((r) => [`${r.guild_id}:${r.user_id}`, true]));

export default {
  name: 'essentials',
  memberLanguage: true,
  // Its commands depend on the settings, but one the owner wrote with the same name still wins.
  givesWay: true,
  title: { en: 'Everyday commands' },
  description: { en: '/help, /settings, /userinfo, /serverinfo, /avatar, /afk, /report and /say. Turn off the ones you do not want.' },
  botPermissions: ['Manage Webhooks'],
  schema: z.object({
    help: z.boolean().default(true), settings: z.boolean().default(true), info: z.boolean().default(true), afk: z.boolean().default(true), say: z.boolean().default(true),
    report: z.boolean().default(true), reportChannel: snowflake.nullable().default(null), reportPing: snowflake.nullable().default(null),
  }),
  fields: [
    { type: 'group', label: { en: 'Commands' } },
    { key: 'help', type: 'bool', label: { en: '/help: what the bot can do' } },
    { key: 'settings', type: 'bool', label: { en: '/settings: each member picks their language and simple text' } },
    { key: 'info', type: 'bool', label: { en: '/userinfo, /serverinfo, /avatar' } },
    { key: 'afk', type: 'bool', label: { en: '/afk: say you are away' } },
    { key: 'say', type: 'bool', label: { en: '/say: write as the bot (Manage Server only)' } },
    { type: 'group', label: { en: 'Reports' }, help: { en: 'Members report someone with /report, or a message with a right-click, then Apps.' } },
    { key: 'report', type: 'bool', label: { en: 'Members can report to the staff' } },
    { key: 'reportChannel', type: 'channel', label: { en: 'Staff channel that receives the reports' }, create: { name: { en: 'reports' }, private: true } },
    { key: 'reportPing', type: 'role', label: { en: 'Role to ping (optional)' } },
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
        await m.reply({ content: `👋 ${tr('Welcome back!')}`, allowedMentions: { repliedUser: false } }).then((x) => setTimeout(() => x.delete().catch(() => {}), 6000).unref()).catch(() => {});
      }
      const lines = [];
      for (const u of m.mentions.users.values()) {
        const key = `${m.channelId}:${u.id}`;
        if (u.id === m.author.id || !away.has(`${guildId}:${u.id}`) || Date.now() - (told.get(key) ?? 0) < 60_000) continue;
        const r = get('SELECT reason, since FROM afk WHERE guild_id = ? AND user_id = ?', guildId, u.id);
        if (!r) continue;
        if (told.size > 2000) told.clear();
        told.set(key, Date.now());
        lines.push(`💤 **${m.guild.members.cache.get(u.id)?.displayName ?? u.username}** ${tr('is away')} (<t:${r.since}:R>)${r.reason ? `: ${r.reason}` : ''}`);
      }
      if (lines.length) await m.reply({ content: lines.slice(0, 5).join('\n').slice(0, 2000), allowedMentions: { parse: [], repliedUser: false } }).catch(() => {});
    },
  },
  async interactions(i, { cfg, args: [what, arg] }) {
    if (what === 'lang') {
      const locale = languages.has(i.values?.[0]) ? i.values[0] : null;
      savePrefs(i.user.id, { locale });
      return i.update(inLocale(locale ?? speak(i.locale) ?? undefined, () => settingsCard(i.user.id)));
    }
    if (what === 'simple') { savePrefs(i.user.id, { simple: prefsOf(i.user.id).simple ? 0 : 1 }); return i.update(settingsCard(i.user.id)); }
    if (what === 'report' && i.isModalSubmit()) return sendReport(i, cfg, arg);
    if (what === 'handled') {
      if (!i.memberPermissions.has(P.ModerateMembers)) return no(i, tr('Staff only.'));
      // The same card without its first button, and who took it.
      const parts = i.message.components[0].components.filter((c) => c.type === 10).map((c) => v2.text(c.content));
      const link = i.message.components[0].components.filter((c) => c.type === 1).flatMap((r) => r.components).find((b) => b.url)?.url;
      return i.update(shared(() => v2.msg(v2.card({ color: 0x23a559, parts: [...parts, v2.text(`✅ ${tr('Taken care of by')} ${i.user} · <t:${now()}:R>`), link ? v2.row(v2.button(link, tr('See the message'))) : null] })))());
    }
    if (what === 'say' && i.isModalSubmit()) {
      if (!i.memberPermissions.has(P.ManageGuild)) return no(i, tr('You cannot do that.'));
      return say(i, arg);
    }
  },
};
