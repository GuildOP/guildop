import { AuditLogEvent, ChannelType, EmbedBuilder, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { z } from 'zod';
import { get } from '../db.js';
import { tr } from '../i18n.js';
import { staffOnly } from '../setup.js';

// Server logs. Every entry of Discord's audit log is posted in the channel of its type, and the things
// Discord does not put in the audit log (message text, joins and leaves, voice) are posted too.
// The setup in the admin asks for the category, the staff roles and the types, then makes one private channel for each.

const snowflake = z.string().regex(/^\d{17,20}$/);

// `or`: where a type goes while it has no channel of its own.
export const CATEGORIES = {
  messages: { icon: '💬', channel: 'message-logs', title: { en: 'Deleted messages' }, help: { en: 'Deleted messages, bulk deletes, pins' } },
  edits: { icon: '✏️', channel: 'edit-logs', or: 'messages', title: { en: 'Edited messages' }, help: { en: 'The text before and after' } },
  joins: { icon: '🚪', channel: 'join-logs', or: 'members', title: { en: 'Joins and leaves' }, help: { en: 'Who comes and goes, age of the account, bots added' } },
  members: { icon: '👥', channel: 'member-logs', title: { en: 'Members' }, help: { en: 'Nicknames, roles given or removed' } },
  moderation: { icon: '🔨', channel: 'mod-logs', title: { en: 'Moderation' }, help: { en: 'Bans, unbans, kicks, timeouts, prunes' } },
  automod: { icon: '🛡️', channel: 'automod-logs', or: 'moderation', title: { en: 'AutoMod' }, help: { en: 'Messages blocked by Discord AutoMod, and changes to its rules' } },
  voice: { icon: '🎙', channel: 'voice-logs', title: { en: 'Voice' }, help: { en: 'Joining, leaving and moving, mutes, deafens, streams' } },
  channels: { icon: '📁', channel: 'channel-logs', title: { en: 'Channels' }, help: { en: 'Channels created, edited, deleted, and their permissions' } },
  threads: { icon: '🧵', channel: 'thread-logs', or: 'channels', title: { en: 'Threads' }, help: { en: 'Threads and forum posts created, edited, deleted' } },
  roles: { icon: '🎭', channel: 'role-logs', title: { en: 'Roles' }, help: { en: 'Roles created, edited, deleted, with the permissions that changed' } },
  invites: { icon: '✉️', channel: 'invite-logs', or: 'server', title: { en: 'Invites' }, help: { en: 'Invites created and deleted' } },
  server: { icon: '⚙️', channel: 'server-logs', title: { en: 'Server' }, help: { en: 'Server settings, webhooks, emojis, events, integrations, and anything else in the audit log' } },
};
const KEYS = Object.keys(CATEGORIES);
const CATEGORY_NAME = '📋┆LOGS';

// Audit log action -> category. Anything not listed lands in "server", so no entry is ever dropped.
const BY_ACTION = {
  MemberKick: 'moderation', MemberPrune: 'moderation', MemberBanAdd: 'moderation', MemberBanRemove: 'moderation',
  AutoModerationRuleCreate: 'automod', AutoModerationRuleUpdate: 'automod', AutoModerationRuleDelete: 'automod',
  AutoModerationBlockMessage: 'automod', AutoModerationFlagToChannel: 'automod', AutoModerationUserCommunicationDisabled: 'automod',
  MemberUpdate: 'members', MemberRoleUpdate: 'members', BotAdd: 'joins',
  MemberMove: 'voice', MemberDisconnect: 'voice', StageInstanceCreate: 'voice', StageInstanceUpdate: 'voice', StageInstanceDelete: 'voice',
  ChannelCreate: 'channels', ChannelUpdate: 'channels', ChannelDelete: 'channels', ChannelOverwriteCreate: 'channels', ChannelOverwriteUpdate: 'channels', ChannelOverwriteDelete: 'channels',
  ThreadCreate: 'threads', ThreadUpdate: 'threads', ThreadDelete: 'threads',
  InviteCreate: 'invites', InviteUpdate: 'invites', InviteDelete: 'invites',
  RoleCreate: 'roles', RoleUpdate: 'roles', RoleDelete: 'roles',
  MessageDelete: 'messages', MessageBulkDelete: 'messages', MessagePin: 'messages', MessageUnpin: 'messages',
};

const COLORS = { Create: 0x23a559, Delete: 0xf23f43, Update: 0xf0b232, All: 0x5865f2 };
const clip = (s, n = 1000) => { const t = String(s ?? ''); return t ? (t.length > n ? `${t.slice(0, n - 1)}…` : t) : '—'; };
const words = (s) => String(s).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
const who = (u) => (u ? `<@${u.id}> (${u.username ?? u.tag ?? u.id})` : '—');
const ts = (ms) => `<t:${Math.floor(ms / 1000)}:R>`;

function value(v) {
  if (v == null || v === '') return '—';
  if (Array.isArray(v)) return v.length ? v.map((x) => (x && typeof x === 'object' ? x.name ?? x.id : x)).join(', ') : '—';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

// What changed between two sets of permissions, by name: "+ Ban Members".
function permissionLines(c) {
  const was = new PermissionsBitField(BigInt(c.old ?? 0)), now = new PermissionsBitField(BigInt(c.new ?? 0));
  return [...now.toArray().filter((p) => !was.has(p, false)).map((p) => `+ ${words(p)}`), ...was.toArray().filter((p) => !now.has(p, false)).map((p) => `- ${words(p)}`)];
}
const hex = (n) => (n ? `#${Number(n).toString(16).padStart(6, '0')}` : '—');

function changeLines(entry) {
  const lines = [];
  for (const c of entry.changes ?? []) {
    const key = words(c.key);
    if (c.key === 'communication_disabled_until') {
      lines.push(`**${key}**: ${c.old ? ts(Date.parse(c.old)) : '—'} → ${c.new ? `${ts(Date.parse(c.new))} (<t:${Math.floor(Date.parse(c.new) / 1000)}:f>)` : '—'}`);
    } else if (['permissions', 'allow', 'deny'].includes(c.key) && /^\d*$/.test(`${c.old ?? ''}${c.new ?? ''}`)) {
      const list = permissionLines(c);
      if (list.length) lines.push(`**${key}**:\n${clip(list.join('\n'), 600)}`);
    } else if (c.key === 'color') {
      lines.push(`**${key}**: ${hex(c.old)} → ${hex(c.new)}`);
    } else if (c.key.startsWith('$')) {
      lines.push(`**${key.replace('$add', 'added').replace('$remove', 'removed')}**: ${clip(value(c.new ?? c.old), 200)}`);
    } else {
      lines.push(`**${key}**: ${clip(value(c.old), 200)} → ${clip(value(c.new), 200)}`);
    }
  }
  return lines.length > 12 ? [...lines.slice(0, 12), `… +${lines.length - 12}`] : lines;
}

function targetText(entry) {
  const t = entry.target;
  const id = entry.targetId;
  const oldName = entry.changes?.find((c) => c.key === 'name')?.old;
  const name = t?.name ?? t?.username ?? t?.code ?? oldName;
  const tag = name ? ` (${name})` : '';
  switch (entry.targetType) {
    case 'User': return id ? `<@${id}>${tag}` : '—';
    case 'Channel': case 'Thread': case 'StageInstance': return `${t?.id ? `<#${id}>` : `#${name ?? id}`}${t?.id ? tag : ''}`;
    case 'Role': return t?.id ? `<@&${id}>${tag}` : `${name ?? id}`;
    default: return id || name ? `${name ?? ''} ${id ? `\`${id}\`` : ''}`.trim() : '—';
  }
}

function extraText(entry) {
  const parts = [];
  for (const [k, v] of Object.entries(entry.extra ?? {})) {
    if (v == null) continue;
    parts.push(`**${words(k)}**: ${typeof v === 'object' ? (v.id ? `${v.name ? `${v.name} ` : ''}\`${v.id}\`` : JSON.stringify(v)) : v}`);
  }
  return parts.join('\n');
}

// Our own /ban, /kick and /timeout are done by the bot, so the audit log names the bot: the case knows the moderator.
const CASE = { MemberKick: ['kick'], MemberBanAdd: ['ban'], MemberBanRemove: ['unban'], MemberUpdate: ['timeout', 'untimeout'] };
async function moderatorOf(entry, guild) {
  const kinds = CASE[AuditLogEvent[entry.action]];
  if (!kinds || entry.executorId !== guild.client.user.id) return null;
  // The case is written just after Discord answers, so it can come a moment later than the entry.
  for (let n = 0; n < 3; n++) {
    const row = get(`SELECT mod_id FROM mod_actions WHERE guild_id = ? AND user_id = ? AND action IN (${kinds.map(() => '?').join(',')}) AND created_at >= ? ORDER BY id DESC`, guild.id, entry.targetId, ...kinds, Math.floor(entry.createdTimestamp / 1000) - 5);
    if (row) return row.mod_id;
    if (n < 2) await new Promise((r) => { setTimeout(r, 700).unref(); });
  }
  return null;
}

export function auditEmbed(entry, modId = null) {
  const action = AuditLogEvent[entry.action] ?? `Action ${entry.action}`;
  const e = new EmbedBuilder().setColor(COLORS[entry.actionType] ?? COLORS.All).setTitle(clip(words(action), 250)).setTimestamp(entry.createdTimestamp);
  const fields = [
    { name: tr('By'), value: modId ? `<@${modId}>` : entry.executor ? who(entry.executor) : entry.executorId ? `<@${entry.executorId}>` : '—', inline: true },
    { name: tr('Target'), value: clip(targetText(entry), 500), inline: true },
  ];
  if (entry.reason) fields.push({ name: tr('Reason'), value: clip(entry.reason) });
  const extra = extraText(entry);
  if (extra) fields.push({ name: tr('Details'), value: clip(extra) });
  const changes = changeLines(entry);
  if (changes.length) fields.push({ name: tr('Changes'), value: clip(changes.join('\n'), 1020) });
  return e.addFields(fields).setFooter({ text: `Audit log · ${entry.id}` });
}

export function categoryOf(entry) {
  const action = AuditLogEvent[entry.action];
  if (action === 'MemberUpdate' && entry.changes?.some((c) => c.key === 'communication_disabled_until')) return 'moderation';
  return BY_ACTION[action] ?? 'server';
}

// The channel of a type, or of the type it falls back to.
export const channelOf = (cfg, type) => cfg[type] ?? (CATEGORIES[type].or ? cfg[CATEGORIES[type].or] : null);

async function send(guild, cfg, type, embed) {
  const id = channelOf(cfg, type);
  const ch = id && guild.channels.cache.get(id);
  if (ch?.isTextBased()) {
    if (!embed.data.timestamp) embed.setTimestamp();
    await ch.send({ embeds: [embed], allowedMentions: { parse: [] } });
  }
}

const logChannelIds = (cfg) => KEYS.map((k) => cfg[k]).filter(Boolean);
const quiet = (cfg, member) => cfg.ignoredRoles.some((r) => member?.roles?.cache?.has(r));
const skipMessage = (cfg, m) => !m.guild || quiet(cfg, m.member) || logChannelIds(cfg).includes(m.channelId) || cfg.ignoredChannels.includes(m.channelId) || (cfg.ignoreBots && m.author?.bot);
const noText = () => tr('(not available: the message was sent before the bot started, or MESSAGE_CONTENT is off)');

const refuse = (message) => { throw Object.assign(new Error(message), { statusCode: 400 }); };

// The category of the logs: the one the log channels are in, or the one made here before. `make` creates it if needed.
export function findLogs(guild, cfg) {
  const used = KEYS.map((k) => guild.channels.cache.get(cfg[k])?.parent).find(Boolean);
  return used ?? guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name === CATEGORY_NAME) ?? null;
}
export const makeLogs = async (guild, cfg) => findLogs(guild, cfg)
  ?? guild.channels.create({ name: CATEGORY_NAME, type: ChannelType.GuildCategory, permissionOverwrites: staffOnly(guild, { write: false }), reason: 'GuildOP logging' });

// Who reads a log channel: the chosen roles, or every role that moderates. Only the bot writes.
const readers = (guild, roles) => {
  const base = staffOnly(guild, { write: false });
  return roles.length ? [...base.slice(0, 2), ...roles.map((id) => ({ id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory], deny: [PermissionFlagsBits.SendMessages] }))] : base;
};
const isPublic = (guild, c) => !!c.permissionsFor(guild.roles.everyone)?.has(PermissionFlagsBits.ViewChannel);

// The private log channel of another module, with the other logs. The same name gives the same channel.
export async function makeLog(guild, cfg, name, roles = []) {
  const parent = await makeLogs(guild, cfg);
  return guild.channels.cache.find((c) => c.parentId === parent.id && c.type === ChannelType.GuildText && c.name === name && !isPublic(guild, c))
    ?? guild.channels.create({ name, type: ChannelType.GuildText, parent: parent.id, permissionOverwrites: readers(guild, roles), reason: 'GuildOP logging' });
}

// One private channel for each type asked for, in the chosen category (or in a new LOGS category), read by the chosen
// roles (or by every role that moderates). What is already set and still exists is kept. Returns the new settings.
export async function setupLogChannels(guild, cfg, { category = null, staffRoles = [], types = KEYS } = {}) {
  const me = guild.members.me ?? (await guild.members.fetchMe());
  if (!me.permissions.has(PermissionFlagsBits.ManageChannels)) refuse(tr('The bot needs the Manage Channels permission.'));
  let parent = category ? guild.channels.cache.get(category) : null;
  if (category && parent?.type !== ChannelType.GuildCategory) refuse(tr('This category does not exist anymore.'));
  if (staffRoles.some((r) => r === guild.id || !guild.roles.cache.has(r))) refuse(tr('One of these roles does not exist anymore.'));
  const missing = KEYS.filter((k) => types.includes(k) && !(cfg[k] && guild.channels.cache.has(cfg[k])));
  if (!missing.length) return { ...cfg };
  const permissionOverwrites = readers(guild, staffRoles);
  parent ??= guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name === CATEGORY_NAME)
    ?? (await guild.channels.create({ name: CATEGORY_NAME, type: ChannelType.GuildCategory, permissionOverwrites, reason: 'GuildOP logging' }));
  if (guild.channels.cache.filter((c) => c.parentId === parent.id).size + missing.length > 50) refuse(tr('This category is full: Discord allows 50 channels in a category.'));
  const next = { ...cfg };
  for (const key of missing) {
    const { icon, channel, help } = CATEGORIES[key];
    // A channel everyone can read never becomes a log channel by its name alone.
    const old = guild.channels.cache.find((c) => c.parentId === parent.id && c.type === ChannelType.GuildText && c.name === `${icon}┆${channel}` && !isPublic(guild, c));
    next[key] = (old ?? (await guild.channels.create({ name: `${icon}┆${channel}`, type: ChannelType.GuildText, parent: parent.id, topic: tr(help), permissionOverwrites, reason: 'GuildOP logging' }))).id;
  }
  return next;
}

export default {
  name: 'logging',
  botPermissions: ['View Audit Log', 'Manage Channels', 'Send Messages', 'Embed Links'],
  title: { en: 'Logging' },
  description: { en: 'Full server logs. Every audit log entry goes to the right channel, plus message edits and deletes, joins, leaves and voice. Each type has its own channel: pick yours, or let the bot make them in the category you choose.' },
  schema: z.object({
    ...Object.fromEntries(KEYS.map((k) => [k, snowflake.nullable().default(null)])),
    ignoredChannels: z.array(snowflake).max(50).default([]),
    ignoredRoles: z.array(snowflake).max(50).default([]),
    ignoreBots: z.boolean().default(false),
  }),
  fields: [
    { type: 'group', label: { en: 'Log channels' }, help: { en: 'One channel for each type. A type left empty is not logged, except these: edited messages go with deleted messages, joins with members, AutoMod with moderation, threads with channels, and invites with server.' } },
    ...KEYS.map((k) => ({ key: k, type: 'channel', label: CATEGORIES[k].title, help: CATEGORIES[k].help, create: { name: { en: CATEGORIES[k].channel }, private: true } })),
    { type: 'group', label: { en: 'What to ignore' } },
    { key: 'ignoredChannels', type: 'channels', label: { en: 'Channels whose messages are never logged' } },
    { key: 'ignoredRoles', type: 'roles', label: { en: 'Roles whose messages and voice are never logged' } },
    { key: 'ignoreBots', type: 'bool', label: { en: 'Ignore messages written by bots' } },
  ],
  events: {
    // Every audit log entry, in the right channel.
    async guildAuditLogEntryCreate({ cfg }, entry, guild) {
      // Moving a role in the list changes every role under it: nothing worth a message.
      if (AuditLogEvent[entry.action] === 'RoleUpdate' && entry.changes?.length && entry.changes.every((c) => c.key === 'position')) return;
      const type = categoryOf(entry);
      if (channelOf(cfg, type)) await send(guild, cfg, type, auditEmbed(entry, await moderatorOf(entry, guild)));
    },

    async messageDelete({ cfg }, m) {
      if (skipMessage(cfg, m)) return;
      const e = new EmbedBuilder().setColor(COLORS.Delete).setTitle(tr('Message deleted'))
        .addFields(
          { name: tr('Author'), value: who(m.author), inline: true },
          { name: tr('Channel'), value: `<#${m.channelId}>`, inline: true },
          { name: tr('Content'), value: m.content ? clip(m.content) : noText() },
        ).setFooter({ text: `Message ${m.id}` });
      const files = [...(m.attachments?.values() ?? [])].map((a) => a.name).join(', ');
      if (files) e.addFields({ name: tr('Files'), value: clip(files) });
      await send(m.guild, cfg, 'messages', e);
    },

    async messageUpdate({ cfg }, before, after) {
      if (skipMessage(cfg, after) || !before.content || before.content === after.content) return;
      const e = new EmbedBuilder().setColor(COLORS.Update).setTitle(tr('Message edited')).setURL(after.url)
        .addFields(
          { name: tr('Author'), value: who(after.author), inline: true },
          { name: tr('Channel'), value: `<#${after.channelId}>`, inline: true },
          { name: tr('Before'), value: clip(before.content) },
          { name: tr('After'), value: clip(after.content) },
        ).setFooter({ text: `Message ${after.id}` });
      await send(after.guild, cfg, 'edits', e);
    },

    async messageDeleteBulk({ cfg }, messages, channel) {
      if (!channel.guild || logChannelIds(cfg).includes(channel.id) || cfg.ignoredChannels.includes(channel.id)) return;
      const lines = [...messages.values()].reverse().slice(0, 15).map((m) => `${m.author ? `**${m.author.username}**` : '?'}: ${clip(m.content, 80)}`).join('\n');
      const e = new EmbedBuilder().setColor(COLORS.Delete).setTitle(tr('{n} messages deleted', { n: messages.size }))
        .addFields({ name: tr('Channel'), value: `<#${channel.id}>`, inline: true }, { name: tr('Last messages'), value: clip(lines || noText(), 1020) });
      await send(channel.guild, cfg, 'messages', e);
    },

    async guildMemberAdd({ cfg }, m) {
      const e = new EmbedBuilder().setColor(COLORS.Create).setTitle(m.user.bot ? tr('Bot joined') : tr('Member joined'))
        .setThumbnail(m.user.displayAvatarURL()).setDescription(who(m.user))
        .addFields({ name: tr('Account created'), value: ts(m.user.createdTimestamp), inline: true }, { name: tr('Members now'), value: String(m.guild.memberCount), inline: true })
        .setFooter({ text: `User ${m.id}` });
      await send(m.guild, cfg, 'joins', e);
    },

    async guildMemberRemove({ cfg }, m) {
      const roles = m.roles?.cache.filter((r) => r.id !== m.guild.id).map((r) => `<@&${r.id}>`).join(' ');
      const e = new EmbedBuilder().setColor(0x80848e).setTitle(tr('Member left'))
        .setThumbnail(m.user.displayAvatarURL()).setDescription(who(m.user))
        .addFields(
          { name: tr('Joined'), value: m.joinedTimestamp ? ts(m.joinedTimestamp) : '—', inline: true },
          { name: tr('Members now'), value: String(m.guild.memberCount), inline: true },
          { name: tr('Roles'), value: clip(roles) },
        ).setFooter({ text: `User ${m.id}` });
      await send(m.guild, cfg, 'joins', e);
    },

    async voiceStateUpdate({ cfg }, before, after) {
      const member = after.member ?? before.member;
      if (!member || quiet(cfg, member) || (cfg.ignoreBots && member.user.bot)) return;
      const lines = [];
      if (before.channelId !== after.channelId) {
        if (!before.channelId) lines.push(tr('Joined <#{channel}>', { channel: after.channelId }));
        else if (!after.channelId) lines.push(tr('Left <#{channel}>', { channel: before.channelId }));
        else lines.push(tr('Moved from <#{from}> to <#{to}>', { from: before.channelId, to: after.channelId }));
      }
      if (before.channelId === after.channelId) {
        const flag = (key, on, off) => { if (before[key] !== after[key]) lines.push(after[key] ? on : off); };
        flag('serverMute', tr('Server muted'), tr('Server unmuted'));
        flag('serverDeaf', tr('Server deafened'), tr('Server undeafened'));
        flag('selfMute', tr('Muted themselves'), tr('Unmuted themselves'));
        flag('selfDeaf', tr('Deafened themselves'), tr('Undeafened themselves'));
        flag('streaming', tr('Started streaming'), tr('Stopped streaming'));
        flag('selfVideo', tr('Turned the camera on'), tr('Turned the camera off'));
      }
      if (!lines.length) return;
      await send(member.guild, cfg, 'voice', new EmbedBuilder().setColor(0x5865f2).setTitle(tr('Voice')).setDescription(`${who(member.user)}\n${lines.join('\n')}`));
    },
  },
};
