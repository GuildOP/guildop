import { AuditLogEvent, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { z } from 'zod';
import { client } from '../discord.js';
import { tr } from '../i18n.js';

// Server logs. Every entry of Discord's audit log is posted in one of seven log channels, and the things
// Discord does not put in the audit log (message text, joins and leaves, voice) are posted too.
// "Create channels" in the admin builds the category and the channels, private to staff.

const snowflake = z.string().regex(/^\d{17,20}$/);

export const CATEGORIES = {
  messages: { icon: '💬', channel: 'message-logs', title: { en: 'Messages', fr: 'Messages' }, help: { en: 'Deleted and edited messages, bulk deletes, pins', fr: 'Messages supprimés et modifiés, suppressions en masse, épingles' } },
  members: { icon: '👥', channel: 'member-logs', title: { en: 'Members', fr: 'Membres' }, help: { en: 'Joins, leaves, nicknames, roles given or removed, bots added', fr: 'Arrivées, départs, pseudos, rôles donnés ou retirés, bots ajoutés' } },
  moderation: { icon: '🔨', channel: 'mod-logs', title: { en: 'Moderation', fr: 'Modération' }, help: { en: 'Bans, unbans, kicks, timeouts, prunes, AutoMod', fr: 'Bannissements, débannissements, expulsions, sourdines, nettoyages, AutoMod' } },
  voice: { icon: '🎙', channel: 'voice-logs', title: { en: 'Voice', fr: 'Vocal' }, help: { en: 'Joining, leaving and moving, mutes, deafens, streams', fr: 'Arrivées, départs et déplacements, micros coupés, sourdines, diffusions' } },
  channels: { icon: '📁', channel: 'channel-logs', title: { en: 'Channels', fr: 'Salons' }, help: { en: 'Channels, threads, permission overwrites, stages', fr: 'Salons, fils, permissions de salon, scènes' } },
  roles: { icon: '🎭', channel: 'role-logs', title: { en: 'Roles', fr: 'Rôles' }, help: { en: 'Roles created, edited, deleted', fr: 'Rôles créés, modifiés, supprimés' } },
  server: { icon: '⚙', channel: 'server-logs', title: { en: 'Server', fr: 'Serveur' }, help: { en: 'Server settings, invites, webhooks, emojis, events, integrations, and anything else in the audit log', fr: "Réglages du serveur, invitations, webhooks, émojis, événements, intégrations et tout le reste de l'audit log" } },
};
const KEYS = Object.keys(CATEGORIES);
const CATEGORY_NAME = '📋┆LOGS';

// Audit log action -> category. Anything not listed lands in "server", so no entry is ever dropped.
const BY_ACTION = {
  MemberKick: 'moderation', MemberPrune: 'moderation', MemberBanAdd: 'moderation', MemberBanRemove: 'moderation',
  AutoModerationRuleCreate: 'moderation', AutoModerationRuleUpdate: 'moderation', AutoModerationRuleDelete: 'moderation',
  AutoModerationBlockMessage: 'moderation', AutoModerationFlagToChannel: 'moderation', AutoModerationUserCommunicationDisabled: 'moderation',
  MemberUpdate: 'members', MemberRoleUpdate: 'members', BotAdd: 'members',
  MemberMove: 'voice', MemberDisconnect: 'voice', StageInstanceCreate: 'voice', StageInstanceUpdate: 'voice', StageInstanceDelete: 'voice',
  ChannelCreate: 'channels', ChannelUpdate: 'channels', ChannelDelete: 'channels', ChannelOverwriteCreate: 'channels', ChannelOverwriteUpdate: 'channels', ChannelOverwriteDelete: 'channels',
  ThreadCreate: 'channels', ThreadUpdate: 'channels', ThreadDelete: 'channels',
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

function changeLines(entry) {
  const lines = [];
  for (const c of entry.changes ?? []) {
    const key = words(c.key);
    if (c.key === 'communication_disabled_until') {
      lines.push(`**${key}**: ${c.old ? ts(Date.parse(c.old)) : '—'} → ${c.new ? `${ts(Date.parse(c.new))} (<t:${Math.floor(Date.parse(c.new) / 1000)}:f>)` : '—'}`);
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

export function auditEmbed(entry) {
  const action = AuditLogEvent[entry.action] ?? `Action ${entry.action}`;
  const e = new EmbedBuilder().setColor(COLORS[entry.actionType] ?? COLORS.All).setTitle(clip(words(action), 250)).setTimestamp(entry.createdTimestamp);
  const fields = [
    { name: tr({ en: 'By', fr: 'Par' }), value: entry.executor ? who(entry.executor) : entry.executorId ? `<@${entry.executorId}>` : '—', inline: true },
    { name: tr({ en: 'Target', fr: 'Cible' }), value: clip(targetText(entry), 500), inline: true },
  ];
  if (entry.reason) fields.push({ name: tr({ en: 'Reason', fr: 'Raison' }), value: clip(entry.reason) });
  const extra = extraText(entry);
  if (extra) fields.push({ name: tr({ en: 'Details', fr: 'Détails' }), value: clip(extra) });
  const changes = changeLines(entry);
  if (changes.length) fields.push({ name: tr({ en: 'Changes', fr: 'Changements' }), value: clip(changes.join('\n'), 1020) });
  return e.addFields(fields).setFooter({ text: `Audit log · ${entry.id}` });
}

export function categoryOf(entry) {
  const action = AuditLogEvent[entry.action];
  if (action === 'MemberUpdate' && entry.changes?.some((c) => c.key === 'communication_disabled_until')) return 'moderation';
  return BY_ACTION[action] ?? 'server';
}

async function send(guild, cfg, category, embed) {
  const id = cfg[category];
  const ch = id && guild.channels.cache.get(id);
  if (ch?.isTextBased()) {
    if (!embed.data.timestamp) embed.setTimestamp();
    await ch.send({ embeds: [embed], allowedMentions: { parse: [] } });
  }
}

const logChannelIds = (cfg) => KEYS.map((k) => cfg[k]).filter(Boolean);
const skipMessage = (cfg, m) => !m.guild || logChannelIds(cfg).includes(m.channelId) || cfg.ignoredChannels.includes(m.channelId) || (cfg.ignoreBots && m.author?.bot);
const noText = () => tr({ en: '(not available: the message was sent before the bot started, or MESSAGE_CONTENT is off)', fr: "(indisponible : message envoyé avant le démarrage du bot, ou MESSAGE_CONTENT désactivé)" });

// Creates the LOGS category and the seven channels (or reuses what exists) and returns the new settings.
export async function setupLogChannels(guild, cfg) {
  const me = guild.members.me ?? (await guild.members.fetchMe());
  if (!me.permissions.has(PermissionFlagsBits.ManageChannels)) throw Object.assign(new Error('The bot needs the Manage Channels permission.'), { statusCode: 400 });
  const staff = guild.roles.cache.filter((r) => r.id !== guild.id && !r.managed && r.permissions.any(PermissionFlagsBits.ManageGuild | PermissionFlagsBits.ModerateMembers | PermissionFlagsBits.Administrator, false));
  const permissionOverwrites = [
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.ReadMessageHistory] },
    ...staff.map((r) => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory], deny: [PermissionFlagsBits.SendMessages] })),
  ];
  let parent = guild.channels.cache.find((c) => c.type === 4 && c.name === CATEGORY_NAME);
  parent ??= await guild.channels.create({ name: CATEGORY_NAME, type: 4, permissionOverwrites, reason: 'GuildOP logging' });
  const next = { ...cfg };
  for (const key of KEYS) {
    const existing = (cfg[key] && guild.channels.cache.get(cfg[key])) || guild.channels.cache.find((c) => c.parentId === parent.id && c.name.endsWith(CATEGORIES[key].channel));
    if (existing) { next[key] = existing.id; continue; }
    const ch = await guild.channels.create({ name: `${CATEGORIES[key].icon}┆${CATEGORIES[key].channel}`, type: 0, parent: parent.id, topic: tr(CATEGORIES[key].help), permissionOverwrites, reason: 'GuildOP logging' });
    next[key] = ch.id;
  }
  return next;
}

export default {
  name: 'logging',
  botPermissions: ['View Audit Log', 'Manage Channels', 'Send Messages', 'Embed Links'],
  title: { en: 'Logging', fr: 'Journaux' },
  description: { en: 'Full server logs. Every audit log entry goes to the right channel, plus message edits and deletes, joins, leaves and voice. One click builds the category and the channels.', fr: "Journaux complets. Chaque entrée de l'audit log va dans le bon salon, avec en plus les messages modifiés ou supprimés, les arrivées, les départs et le vocal. Un clic crée la catégorie et les salons." },
  schema: z.object({
    ...Object.fromEntries(KEYS.map((k) => [k, snowflake.nullable().default(null)])),
    ignoredChannels: z.array(snowflake).max(50).default([]),
    ignoreBots: z.boolean().default(false),
  }),
  fields: [
    ...KEYS.map((k) => ({ key: k, type: 'channel', label: { en: `${CATEGORIES[k].icon} ${CATEGORIES[k].title.en} log channel`, fr: `${CATEGORIES[k].icon} Salon des journaux : ${CATEGORIES[k].title.fr}` }, help: CATEGORIES[k].help })),
    { key: 'ignoredChannels', type: 'channels', label: { en: 'Channels whose messages are never logged', fr: 'Salons dont les messages ne sont jamais journalisés' } },
    { key: 'ignoreBots', type: 'bool', label: { en: 'Ignore messages written by bots', fr: 'Ignorer les messages écrits par des bots' } },
  ],
  events: {
    // Every audit log entry, in the right channel.
    async guildAuditLogEntryCreate({ cfg }, entry, guild) {
      await send(guild, cfg, categoryOf(entry), auditEmbed(entry));
    },

    async messageDelete({ cfg }, m) {
      if (skipMessage(cfg, m)) return;
      const e = new EmbedBuilder().setColor(COLORS.Delete).setTitle(tr({ en: 'Message deleted', fr: 'Message supprimé' }))
        .addFields(
          { name: tr({ en: 'Author', fr: 'Auteur' }), value: who(m.author), inline: true },
          { name: tr({ en: 'Channel', fr: 'Salon' }), value: `<#${m.channelId}>`, inline: true },
          { name: tr({ en: 'Content', fr: 'Contenu' }), value: m.content ? clip(m.content) : noText() },
        ).setFooter({ text: `Message ${m.id}` });
      const files = [...(m.attachments?.values() ?? [])].map((a) => a.name).join(', ');
      if (files) e.addFields({ name: tr({ en: 'Files', fr: 'Fichiers' }), value: clip(files) });
      await send(m.guild, cfg, 'messages', e);
    },

    async messageUpdate({ cfg }, before, after) {
      if (skipMessage(cfg, after) || !before.content || before.content === after.content) return;
      const e = new EmbedBuilder().setColor(COLORS.Update).setTitle(tr({ en: 'Message edited', fr: 'Message modifié' })).setURL(after.url)
        .addFields(
          { name: tr({ en: 'Author', fr: 'Auteur' }), value: who(after.author), inline: true },
          { name: tr({ en: 'Channel', fr: 'Salon' }), value: `<#${after.channelId}>`, inline: true },
          { name: tr({ en: 'Before', fr: 'Avant' }), value: clip(before.content) },
          { name: tr({ en: 'After', fr: 'Après' }), value: clip(after.content) },
        ).setFooter({ text: `Message ${after.id}` });
      await send(after.guild, cfg, 'messages', e);
    },

    async messageDeleteBulk({ cfg }, messages, channel) {
      if (!channel.guild || logChannelIds(cfg).includes(channel.id) || cfg.ignoredChannels.includes(channel.id)) return;
      const lines = [...messages.values()].reverse().slice(0, 15).map((m) => `${m.author ? `**${m.author.username}**` : '?'}: ${clip(m.content, 80)}`).join('\n');
      const e = new EmbedBuilder().setColor(COLORS.Delete).setTitle(tr({ en: `${messages.size} messages deleted`, fr: `${messages.size} messages supprimés` }))
        .addFields({ name: tr({ en: 'Channel', fr: 'Salon' }), value: `<#${channel.id}>`, inline: true }, { name: tr({ en: 'Last messages', fr: 'Derniers messages' }), value: clip(lines || noText(), 1020) });
      await send(channel.guild, cfg, 'messages', e);
    },

    async guildMemberAdd({ cfg }, m) {
      const e = new EmbedBuilder().setColor(COLORS.Create).setTitle(m.user.bot ? tr({ en: 'Bot joined', fr: 'Bot arrivé' }) : tr({ en: 'Member joined', fr: 'Membre arrivé' }))
        .setThumbnail(m.user.displayAvatarURL()).setDescription(who(m.user))
        .addFields({ name: tr({ en: 'Account created', fr: 'Compte créé' }), value: ts(m.user.createdTimestamp), inline: true }, { name: tr({ en: 'Members now', fr: 'Membres maintenant' }), value: String(m.guild.memberCount), inline: true })
        .setFooter({ text: `User ${m.id}` });
      await send(m.guild, cfg, 'members', e);
    },

    async guildMemberRemove({ cfg }, m) {
      const roles = m.roles?.cache.filter((r) => r.id !== m.guild.id).map((r) => `<@&${r.id}>`).join(' ');
      const e = new EmbedBuilder().setColor(0x80848e).setTitle(tr({ en: 'Member left', fr: 'Membre parti' }))
        .setThumbnail(m.user.displayAvatarURL()).setDescription(who(m.user))
        .addFields(
          { name: tr({ en: 'Joined', fr: 'Arrivé' }), value: m.joinedTimestamp ? ts(m.joinedTimestamp) : '—', inline: true },
          { name: tr({ en: 'Members now', fr: 'Membres maintenant' }), value: String(m.guild.memberCount), inline: true },
          { name: tr({ en: 'Roles', fr: 'Rôles' }), value: clip(roles) },
        ).setFooter({ text: `User ${m.id}` });
      await send(m.guild, cfg, 'members', e);
    },

    async voiceStateUpdate({ cfg }, before, after) {
      const member = after.member ?? before.member;
      if (!member || (cfg.ignoreBots && member.user.bot)) return;
      const lines = [];
      if (before.channelId !== after.channelId) {
        if (!before.channelId) lines.push(tr({ en: `Joined <#${after.channelId}>`, fr: `A rejoint <#${after.channelId}>` }));
        else if (!after.channelId) lines.push(tr({ en: `Left <#${before.channelId}>`, fr: `A quitté <#${before.channelId}>` }));
        else lines.push(tr({ en: `Moved from <#${before.channelId}> to <#${after.channelId}>`, fr: `Déplacé de <#${before.channelId}> vers <#${after.channelId}>` }));
      }
      if (before.channelId === after.channelId) {
        const flag = (key, on, off) => { if (before[key] !== after[key]) lines.push(after[key] ? on : off); };
        flag('serverMute', tr({ en: 'Server muted', fr: 'Micro coupé par un modérateur' }), tr({ en: 'Server unmuted', fr: 'Micro rétabli par un modérateur' }));
        flag('serverDeaf', tr({ en: 'Server deafened', fr: 'Casque coupé par un modérateur' }), tr({ en: 'Server undeafened', fr: 'Casque rétabli par un modérateur' }));
        flag('selfMute', tr({ en: 'Muted themselves', fr: 'S’est mis en sourdine' }), tr({ en: 'Unmuted themselves', fr: 'A réactivé son micro' }));
        flag('selfDeaf', tr({ en: 'Deafened themselves', fr: 'A coupé son casque' }), tr({ en: 'Undeafened themselves', fr: 'A réactivé son casque' }));
        flag('streaming', tr({ en: 'Started streaming', fr: 'A commencé une diffusion' }), tr({ en: 'Stopped streaming', fr: 'A arrêté la diffusion' }));
        flag('selfVideo', tr({ en: 'Turned the camera on', fr: 'A activé la caméra' }), tr({ en: 'Turned the camera off', fr: 'A coupé la caméra' }));
      }
      if (!lines.length) return;
      await send(member.guild, cfg, 'voice', new EmbedBuilder().setColor(0x5865f2).setTitle(tr({ en: 'Voice', fr: 'Vocal' })).setDescription(`${who(member.user)}\n${lines.join('\n')}`));
    },
  },
};
