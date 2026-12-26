import { ApplicationCommandType, ContextMenuCommandBuilder, EmbedBuilder, PermissionFlagsBits as P, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { client } from '../discord.js';
import { durationText, parseDuration, suggestDurations } from '../duration.js';
import { inLocale, shared, tr } from '../i18n.js';
import { prefsOf } from '../members.js';
import { v2 } from '../v2.js';
import { hooks } from './hooks.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const now = () => Math.floor(Date.now() / 1000);
const COLORS = { warn: 0xfee75c, kick: 0xf0b232, ban: 0xed4245, timeout: 0xeb459e, unban: 0x23a559, untimeout: 0x23a559, note: 0x80848e };
const NAMES = {
  warn: { en: 'Warning' }, kick: { en: 'Kick' }, ban: { en: 'Ban' }, timeout: { en: 'Timeout' }, unban: { en: 'Unban' }, untimeout: { en: 'End of timeout' }, note: { en: 'Staff note' },
};
const nameOf = (action) => (NAMES[action] ? tr(NAMES[action]) : action);
const MAX_TIMEOUT = 28 * 86400;

export const actionsOf = (guildId, userId) =>
  all('SELECT id, mod_id, action, reason, created_at FROM mod_actions WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT 50', guildId, userId);

// Everyone in the log channel reads this: it is in the language of the site.
const log = shared(async (guild, cfg, title, color, fields) => {
  const ch = cfg.logChannel && guild.channels.cache.get(cfg.logChannel);
  if (ch?.isTextBased()) await ch.send({ embeds: [new EmbedBuilder().setColor(color).setTitle(title()).addFields(fields().filter(Boolean)).setTimestamp()], allowedMentions: { parse: [] } }).catch(() => {});
});

// Keeps the case, tells the log channel, and returns the case number.
async function record(guild, cfg, user, modUser, action, reason, extra = () => '') {
  const id = Number(run('INSERT INTO mod_actions (guild_id, user_id, mod_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)', guild.id, user.id, modUser.id, action, reason, now()).lastInsertRowid);
  await log(guild, cfg, () => `${nameOf(action)} #${id}`, COLORS[action], () => [
    { name: tr('Member'), value: `${user} (${user.id})`, inline: true }, { name: tr('Moderator'), value: `${modUser}`, inline: true },
    { name: tr('Reason'), value: ((reason || '—') + extra()).slice(0, 1000) }]);
  return id;
}

// A private message in the language of the person who gets it.
const tell = (cfg, user, build) => (cfg.dmUser ? user.send(inLocale(prefsOf(user.id).locale ?? undefined, build)).catch(() => {}) : null);
// Same rule as Discord itself: nobody acts on someone placed at their level or above.
const outranks = (i, member) => i.user.id === i.guild.ownerId || (member.id !== i.guild.ownerId && i.member.roles.highest.comparePositionTo(member.roles.highest) > 0);
const done = (i, text) => i.reply({ content: text, flags: 64, allowedMentions: { parse: [] } });
const until = (text, seconds) => `${text} (${durationText(seconds)})`;

const reasonOpt = (o) => o.setName('reason').setDescription('Reason').setMaxLength(400).setAutocomplete(true);
const userOpt = (o) => o.setName('user').setDescription('Member').setRequired(true);
const slash = (name, about, perm) => new SlashCommandBuilder().setName(name).setDescription(about).setDefaultMemberPermissions(perm).setContexts(0);

async function autocomplete(i, { cfg }) {
  const o = i.options.getFocused(true);
  if (o.name === 'duration') return i.respond(suggestDurations(o.value, i.commandName === 'ban' ? ['1d', '7d', '30d', '90d'] : ['5m', '10m', '1h', '6h', '1d', '7d', '28d']));
  const typed = o.value.toLowerCase();
  return i.respond(cfg.reasons.split('\n').map((r) => r.trim().slice(0, 100)).filter((r) => r && r.toLowerCase().includes(typed)).slice(0, 25).map((r) => ({ name: r, value: r })));
}

// ---- What the commands and the right-click menu share ---------------------------
async function warn(i, cfg, user, reason) {
  if (user.bot) return done(i, tr('You cannot warn a bot.'));
  const member = i.guild.members.cache.get(user.id);
  if (member && !outranks(i, member)) return done(i, tr('This member is at your level or above.'));
  await i.deferReply({ flags: 64 });
  const id = await record(i.guild, cfg, user, i.user, 'warn', reason);
  await tell(cfg, user, () => `⚠️ ${tr('You were warned in')} **${i.guild.name}**: ${reason}`);
  const next = member && await escalate(i.guild, cfg, member);
  return i.editReply(`✅ ${user.username} · ${nameOf('warn')} #${id}${next ? `\n⚡ ${next}` : ''}`);
}

// "3 warnings in 30 days: timeout for 1 h". Returns what was done, in words.
async function escalate(guild, cfg, member) {
  const since = cfg.warnDays ? now() - cfg.warnDays * 86400 : 0;
  const n = get("SELECT COUNT(*) AS n FROM mod_actions WHERE guild_id = ? AND user_id = ? AND action = 'warn' AND created_at >= ?", guild.id, member.id, since).n;
  const step = cfg.steps.find((s) => s.count === n);
  if (!step) return null;
  const why = shared(() => tr('{n} warnings', { n }))();
  const seconds = Math.min(MAX_TIMEOUT, step.minutes * 60);
  const able = { timeout: member.moderatable, kick: member.kickable, ban: member.bannable }[step.action];
  if (!able) return tr('{n} warnings, but I cannot act on this member.', { n });
  await tell(cfg, member.user, () => `⚡ **${guild.name}**: ${tr('{n} warnings', { n })} · ${step.action === 'timeout' ? until(nameOf('timeout'), seconds) : nameOf(step.action)}`);
  if (step.action === 'timeout') await member.timeout(seconds * 1000, why);
  else if (step.action === 'kick') await member.kick(why);
  else {
    await hooks.beforeBan(guild, member.user, why);
    await guild.members.ban(member, { reason: why });
  }
  await record(guild, cfg, member.user, client.user, step.action, why, () => (step.action === 'timeout' ? ` (${durationText(seconds)})` : ''));
  return `${tr('{n} warnings', { n })} · ${step.action === 'timeout' ? until(nameOf('timeout'), seconds) : nameOf(step.action)}`;
}

function history(i, user) {
  const rows = actionsOf(i.guildId, user.id);
  const count = (a) => rows.filter((r) => r.action === a).length;
  const lines = rows.slice(0, 15).map((r) => `\`#${r.id}\` **${nameOf(r.action)}** <t:${r.created_at}:d> · <@${r.mod_id}>\n> ${(r.reason || '—').slice(0, 150)}`);
  const sum = ['warn', 'timeout', 'kick', 'ban'].filter(count).map((a) => `${nameOf(a)} × ${count(a)}`).join(' · ');
  return i.reply(v2.msg(v2.card({ color: rows.length ? COLORS.warn : COLORS.unban, parts: [
    v2.section(`### ${user}\n${rows.length ? sum : tr('Clean record.')}`, v2.thumb(user.displayAvatarURL({ size: 128 }), tr('Avatar'))),
    lines.length ? v2.text(lines.join('\n')) : null, rows.length > 15 ? v2.text(`-# ${tr('The last 15 are shown.')}`) : null] }), { ephemeral: true }));
}

async function setLock(i, cfg, channel, locked, reason) {
  if (!channel.permissionOverwrites || !channel.permissionsFor(i.guild.members.me).has([P.ManageChannels, P.ViewChannel])) return done(i, tr('I cannot change this channel. Give me Manage Channels.'));
  const everyone = i.guild.roles.everyone;
  const saved = get('SELECT send, threads, own FROM channel_locks WHERE channel_id = ?', channel.id);
  if (locked === !!saved) return done(i, locked ? tr('Already locked.') : tr('This channel was not locked with /lock.'));
  await i.deferReply({ flags: 64 });
  const read = (flag, who = everyone.id) => { const o = channel.permissionOverwrites.cache.get(who); return o?.allow.has(flag) ? 'yes' : o?.deny.has(flag) ? 'no' : null; };
  const me = i.guild.members.me;
  if (locked) {
    const own = channel.permissionOverwrites.cache.has(me.id) ? [read(P.SendMessages, me.id), read(P.SendMessagesInThreads, me.id)] : [];
    // The bot keeps its voice, or its panels and logs would stop here too.
    await channel.permissionOverwrites.edit(me, { SendMessages: true, SendMessagesInThreads: true });
    const before = [read(P.SendMessages), read(P.SendMessagesInThreads)];
    await channel.permissionOverwrites.edit(everyone, { SendMessages: false, SendMessagesInThreads: false }, { reason });
    run('INSERT OR REPLACE INTO channel_locks (channel_id, guild_id, send, threads, own) VALUES (?, ?, ?, ?, ?)', channel.id, i.guildId, ...before, JSON.stringify(own));
  } else {
    const back = { yes: true, no: false };
    await channel.permissionOverwrites.edit(everyone, { SendMessages: back[saved.send] ?? null, SendMessagesInThreads: back[saved.threads] ?? null }, { reason });
    // The rule made for the bot goes too, or comes back as it was. Locks from before this was saved keep it.
    const own = saved.own && JSON.parse(saved.own);
    if (own?.length) await channel.permissionOverwrites.edit(me, { SendMessages: back[own[0]] ?? null, SendMessagesInThreads: back[own[1]] ?? null }, { reason });
    else if (own) await channel.permissionOverwrites.delete(me, reason);
    run('DELETE FROM channel_locks WHERE channel_id = ?', channel.id);
  }
  await shared(() => channel.send({ content: locked ? `🔒 ${tr('This channel is locked.')}${reason ? ` ${reason}` : ''}` : `🔓 ${tr('This channel is open again.')}`, allowedMentions: { parse: [] } }).catch(() => {}))();
  await log(i.guild, cfg, () => (locked ? `🔒 ${tr('Channel locked')}` : `🔓 ${tr('Channel opened')}`), locked ? COLORS.kick : COLORS.unban, () => [{ name: tr('Channel'), value: `${channel}`, inline: true }, { name: tr('Moderator'), value: `${i.user}`, inline: true }, reason && { name: tr('Reason'), value: reason }]);
  return i.editReply(locked ? `🔒 ${channel}` : `🔓 ${channel}`);
}

const channelOpt = (o) => o.setName('channel').setDescription('Channel (empty = this one)').addChannelTypes(0, 5, 15, 2, 13);

export default {
  name: 'moderation',
  memberLanguage: true,
  botPermissions: ['Moderate Members', 'Kick Members', 'Ban Members', 'Manage Messages', 'Manage Channels', 'Manage Nicknames'],
  title: { en: 'Moderation' },
  description: { en: 'Warn, timeout, kick, ban, clean, lock and slow down, with a case history, a log channel and automatic sanctions.' },
  schema: z.object({
    logChannel: snowflake.nullable().default(null),
    dmUser: z.boolean().default(true),
    reasons: z.string().max(2000).default(''),
    warnDays: z.number().int().min(0).max(365).default(30),
    steps: z.array(z.object({
      key: z.string().regex(/^[a-z0-9]{2,12}$/), count: z.number().int().min(1).max(50), action: z.enum(['timeout', 'kick', 'ban']).default('timeout'), minutes: z.number().int().min(1).max(40320).default(60),
    })).max(10).default([]),
  }),
  fields: [
    { key: 'logChannel', type: 'channel', label: { en: 'Moderation log channel' }, create: { name: { en: 'mod-log' }, private: true } },
    { key: 'dmUser', type: 'bool', label: { en: 'Send the member a private message' } },
    { key: 'reasons', type: 'textarea', label: { en: 'Ready-made reasons, one per line' }, help: { en: 'Offered to your staff while they type a command.' },
      suggest: [{ en: 'Spam or advertising\nInsults or harassment\nHateful content\nNot safe for work content\nScam or phishing link\nIgnoring the staff' }, { en: 'Random deathmatch\nBreaking character\nMetagaming\nPowergaming\nCombat logging\nNot valuing your life' }] },
    { type: 'group', label: { en: 'Automatic sanctions' }, help: { en: 'Leave empty to decide each time yourself.' } },
    { key: 'warnDays', type: 'number', label: { en: 'Warnings count for (0 = forever)' } },
    { key: 'steps', type: 'list', idKey: 'key', itemLabel: 'count', max: 10, label: { en: 'Sanctions' }, addLabel: { en: 'Add a sanction' }, blank: { count: 3, action: 'timeout', minutes: 60 },
      fields: [
        { key: 'count', type: 'number', label: { en: 'At this number of warnings' } },
        { key: 'action', type: 'select', label: { en: 'Do this' }, options: [{ value: 'timeout', label: { en: 'Timeout' } }, { value: 'kick', label: { en: 'Kick' } }, { value: 'ban', label: { en: 'Ban' } }] },
        { key: 'minutes', type: 'number', unit: 'm', label: { en: 'Length of the timeout' } },
      ] },
  ],
  presets: [
    { key: 'gentle', label: { en: 'Gentle' }, config: { warnDays: 30, steps: [{ key: 'gentle3', count: 3, action: 'timeout', minutes: 60 }, { key: 'gentle5', count: 5, action: 'timeout', minutes: 1440 }] } },
    { key: 'firm', label: { en: 'Firm' }, config: { warnDays: 90, steps: [{ key: 'firm2', count: 2, action: 'timeout', minutes: 60 }, { key: 'firm3', count: 3, action: 'timeout', minutes: 1440 }, { key: 'firm4', count: 4, action: 'kick', minutes: 60 }, { key: 'firm5', count: 5, action: 'ban', minutes: 60 }] } },
    { key: 'none', label: { en: 'No automatic sanction' }, config: { steps: [] } },
  ],
  jobs: [{
    // Temporary bans that are over. Also when the module was turned off since: the person was told an end date.
    every: 60_000,
    always: true,
    async run({ cfg, guildId, enabled = true }) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return;
      for (const b of all('SELECT user_id FROM temp_bans WHERE guild_id = ? AND until <= ? LIMIT 20', guildId, now())) {
        let ok = true;
        try { await guild.members.unban(b.user_id, 'End of a temporary ban'); } catch (e) {
          if (e.code !== 10026) { // 10026: not banned anymore
            // One that fails does not hold back the others, and is tried again in an hour.
            run('UPDATE temp_bans SET until = ? WHERE guild_id = ? AND user_id = ?', now() + 3600, guildId, b.user_id);
            console.warn(`[moderation] temporary ban of ${b.user_id} not ended: ${e.message}`);
            continue;
          }
          ok = false;
        }
        run('DELETE FROM temp_bans WHERE guild_id = ? AND user_id = ?', guildId, b.user_id);
        if (ok && enabled) await record(guild, cfg, await client.users.fetch(b.user_id), client.user, 'unban', shared(() => tr('The ban is over'))());
      }
    },
  }],
  events: {
    // Unbanned by hand: the timer would unban them again after a later ban.
    guildBanRemove({ guildId }, ban) { run('DELETE FROM temp_bans WHERE guild_id = ? AND user_id = ?', guildId, ban.user.id); },
    channelDelete(_, ch) { run('DELETE FROM channel_locks WHERE channel_id = ?', ch.id); },
  },
  commands: [
    {
      data: slash('warn', 'Warn a member', P.ModerateMembers).addUserOption(userOpt).addStringOption((o) => reasonOpt(o).setRequired(true)), autocomplete,
      execute: (i, { cfg }) => warn(i, cfg, i.options.getUser('user'), i.options.getString('reason')),
    },
    {
      data: slash('warnings', 'Show the history of a member', P.ModerateMembers).addUserOption(userOpt),
      execute: (i) => history(i, i.options.getUser('user')),
    },
    {
      data: slash('timeout', 'Timeout a member', P.ModerateMembers).addUserOption(userOpt)
        .addStringOption((o) => o.setName('duration').setDescription('10m, 1h, 2d (28 days at most)').setRequired(true).setMaxLength(20).setAutocomplete(true)).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const seconds = parseDuration(i.options.getString('duration'));
        const reason = i.options.getString('reason') ?? '';
        if (!seconds || seconds > MAX_TIMEOUT) return done(i, tr('Write a length like 10m, 1h or 2d, 28 days at most.'));
        if (!member?.moderatable || !outranks(i, member)) return done(i, tr('I cannot timeout this member.'));
        await i.deferReply({ flags: 64 });
        await member.timeout(seconds * 1000, reason || undefined);
        await tell(cfg, member.user, () => `🔇 ${until(tr('Timeout in'), seconds)} **${i.guild.name}**: ${reason || '—'}`);
        const id = await record(i.guild, cfg, member.user, i.user, 'timeout', reason, () => ` (${durationText(seconds)})`);
        await i.editReply(`✅ ${member.user.username} · ${until(nameOf('timeout'), seconds)} #${id}`);
      },
    },
    {
      data: slash('untimeout', 'End the timeout of a member', P.ModerateMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.isCommunicationDisabled?.()) return done(i, tr('This member is not in timeout.'));
        if (!member.moderatable || !outranks(i, member)) return done(i, tr('I cannot act on this member.'));
        await i.deferReply({ flags: 64 });
        await member.timeout(null, reason || undefined);
        const id = await record(i.guild, cfg, member.user, i.user, 'untimeout', reason);
        await i.editReply(`✅ ${member.user.username} · ${nameOf('untimeout')} #${id}`);
      },
    },
    {
      data: slash('kick', 'Kick a member', P.KickMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.kickable || !outranks(i, member)) return done(i, tr('I cannot kick this member.'));
        await i.deferReply({ flags: 64 });
        await tell(cfg, member.user, () => `👢 ${tr('You were kicked from')} **${i.guild.name}**: ${reason || '—'}`);
        await member.kick(reason || undefined);
        const id = await record(i.guild, cfg, member.user, i.user, 'kick', reason);
        await i.editReply(`✅ ${member.user.username} · ${nameOf('kick')} #${id}`);
      },
    },
    {
      data: slash('ban', 'Ban someone, for good or for a while', P.BanMembers).addUserOption(userOpt).addStringOption(reasonOpt)
        .addStringOption((o) => o.setName('duration').setDescription('7d, 30d (empty = for good)').setMaxLength(20).setAutocomplete(true))
        .addIntegerOption((o) => o.setName('delete_days').setDescription('Delete messages from the last days (0-7)').setMinValue(0).setMaxValue(7)), autocomplete,
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        const typed = i.options.getString('duration');
        const seconds = typed ? parseDuration(typed, 'd') : 0;
        if (typed && !seconds) return done(i, tr('Write a length like 1d or 30d, or leave it empty.'));
        if (member && (!member.bannable || !outranks(i, member))) return done(i, tr('I cannot ban this member.'));
        await i.deferReply({ flags: 64 });
        const end = seconds ? now() + seconds : null;
        if (member) await tell(cfg, member.user, () => `🔨 ${tr('You were banned from')} **${i.guild.name}**: ${reason || '—'}${end ? `\n${tr('Until')} <t:${end}:f>` : ''}`);
        if (member && !end) await hooks.beforeBan(i.guild, user, reason);
        await i.guild.members.ban(user, { reason: reason || undefined, deleteMessageSeconds: (i.options.getInteger('delete_days') ?? 0) * 86400 });
        run('DELETE FROM temp_bans WHERE guild_id = ? AND user_id = ?', i.guildId, user.id);
        if (end) run('INSERT INTO temp_bans (guild_id, user_id, until) VALUES (?, ?, ?)', i.guildId, user.id, end);
        const id = await record(i.guild, cfg, user, i.user, 'ban', reason, () => (end ? ` (${durationText(seconds)})` : ''));
        await i.editReply(`✅ ${user.username} · ${nameOf('ban')} #${id}${end ? ` · <t:${end}:R>` : ''}`);
      },
    },
    {
      data: slash('unban', 'Unban someone (paste their ID)', P.BanMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const reason = i.options.getString('reason') ?? '';
        await i.deferReply({ flags: 64 });
        try { await i.guild.members.unban(user, reason || undefined); } catch (e) {
          if (e.code === 10026) return i.editReply(tr('This person is not banned.'));
          throw e;
        }
        const id = await record(i.guild, cfg, user, i.user, 'unban', reason);
        return i.editReply(`✅ ${user.username} · ${nameOf('unban')} #${id}`);
      },
    },
    {
      data: slash('purge', 'Delete many messages of this channel', P.ManageMessages)
        .addIntegerOption((o) => o.setName('count').setDescription('How many recent messages to look at (1-100)').setMinValue(1).setMaxValue(100).setRequired(true))
        .addUserOption((o) => o.setName('user').setDescription('Only from this person'))
        .addStringOption((o) => o.setName('only').setDescription('Only this kind').addChoices({ name: 'Bots', value: 'bots' }, { name: 'Links', value: 'links' }, { name: 'Images and files', value: 'files' })),
      async execute(i, { cfg }) {
        if (!i.channel?.bulkDelete || !i.appPermissions.has([P.ManageMessages, P.ReadMessageHistory])) return done(i, tr('I cannot delete messages here.'));
        await i.deferReply({ flags: 64 });
        const who = i.options.getUser('user'), only = i.options.getString('only');
        const found = [...(await i.channel.messages.fetch({ limit: i.options.getInteger('count') })).values()].filter((m) => !m.pinned && (!who || m.author.id === who.id)
          && (only !== 'bots' || m.author.bot) && (only !== 'links' || /https?:\/\//.test(m.content)) && (only !== 'files' || m.attachments.size));
        // Discord refuses to delete in bulk what is older than 14 days.
        const fresh = found.filter((m) => Date.now() - m.createdTimestamp < 14 * 86_400_000 - 60_000);
        const n = fresh.length ? (await i.channel.bulkDelete(fresh, true)).size : 0;
        if (n) await log(i.guild, cfg, () => `🧹 ${tr('Messages deleted')}`, COLORS.kick, () => [{ name: tr('Channel'), value: `${i.channel}`, inline: true }, { name: tr('Moderator'), value: `${i.user}`, inline: true }, { name: tr('Messages'), value: String(n), inline: true }, who && { name: tr('Member'), value: `${who}`, inline: true }]);
        await i.editReply(`🧹 ${tr('{n} deleted.', { n })}${found.length > fresh.length ? ` ${tr('{n} are older than 14 days: Discord does not allow it.', { n: found.length - fresh.length })}` : ''}`);
      },
    },
    {
      data: slash('slowmode', 'Make people wait between two messages', P.ManageChannels)
        .addStringOption((o) => o.setName('duration').setDescription('5s, 1m, 1h (0 = off, 6h at most)').setRequired(true).setMaxLength(10)).addChannelOption(channelOpt),
      async execute(i) {
        const ch = i.options.getChannel('channel') ?? i.channel;
        const seconds = parseDuration(i.options.getString('duration'), 's');
        if (seconds === null || seconds > 21600) return done(i, tr('Write a length like 5s, 1m or 1h, 6 hours at most.'));
        if (!ch.setRateLimitPerUser || !ch.permissionsFor(i.guild.members.me)?.has(P.ManageChannels)) return done(i, tr('I cannot change this channel.'));
        await ch.setRateLimitPerUser(seconds, i.user.username);
        return done(i, `🐢 ${ch} · ${seconds ? durationText(seconds) : tr('off')}`);
      },
    },
    {
      data: slash('lock', 'Stop everyone from writing in a channel', P.ManageChannels).addChannelOption(channelOpt).addStringOption(reasonOpt), autocomplete,
      execute: (i, { cfg }) => setLock(i, cfg, i.options.getChannel('channel') ?? i.channel, true, i.options.getString('reason') ?? ''),
    },
    {
      data: slash('unlock', 'Open a channel again', P.ManageChannels).addChannelOption(channelOpt),
      execute: (i, { cfg }) => setLock(i, cfg, i.options.getChannel('channel') ?? i.channel, false, ''),
    },
    {
      data: slash('note', 'Write a staff note about a member (they are not told)', P.ModerateMembers).addUserOption(userOpt)
        .addStringOption((o) => o.setName('text').setDescription('The note').setRequired(true).setMaxLength(400)),
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const id = await record(i.guild, cfg, user, i.user, 'note', i.options.getString('text'));
        await done(i, `📝 ${user.username} · ${nameOf('note')} #${id}`);
      },
    },
    {
      data: slash('nick', 'Change or remove the nickname of a member', P.ManageNicknames).addUserOption(userOpt)
        .addStringOption((o) => o.setName('name').setDescription('New nickname (empty = remove it)').setMaxLength(32)),
      async execute(i) {
        const member = i.options.getMember('user');
        if (!member?.manageable || !outranks(i, member)) return done(i, tr('I cannot rename this member.'));
        await member.setNickname(i.options.getString('name'), i.user.username);
        return done(i, `✅ ${member.user.username} → ${i.options.getString('name') ?? tr('no nickname')}`);
      },
    },
    {
      data: slash('case', 'Read, correct or delete a case', P.ModerateMembers)
        .addSubcommand((s) => s.setName('show').setDescription('Read a case').addIntegerOption((o) => o.setName('number').setDescription('Case number').setRequired(true).setMinValue(1)))
        .addSubcommand((s) => s.setName('reason').setDescription('Change the reason').addIntegerOption((o) => o.setName('number').setDescription('Case number').setRequired(true).setMinValue(1)).addStringOption((o) => reasonOpt(o).setRequired(true)))
        .addSubcommand((s) => s.setName('delete').setDescription('Delete a case').addIntegerOption((o) => o.setName('number').setDescription('Case number').setRequired(true).setMinValue(1))), autocomplete,
      async execute(i, { cfg }) {
        const c = get('SELECT * FROM mod_actions WHERE id = ? AND guild_id = ?', i.options.getInteger('number'), i.guildId);
        if (!c) return done(i, tr('No case has this number.'));
        const what = i.options.getSubcommand();
        const text = (reason = c.reason) => `**${nameOf(c.action)} #${c.id}** · <@${c.user_id}> · <t:${c.created_at}:f>\n${tr('By')} <@${c.mod_id}>\n> ${reason || '—'}`;
        if (what === 'show') return done(i, text());
        // Moderators correct their own cases; the others need Manage Server.
        if (c.mod_id !== i.user.id && !i.memberPermissions.has(P.ManageGuild)) return done(i, tr('Only its author or an admin can change this case.'));
        const reason = i.options.getString('reason');
        if (what === 'reason') run('UPDATE mod_actions SET reason = ? WHERE id = ?', reason, c.id);
        else run('DELETE FROM mod_actions WHERE id = ?', c.id);
        await log(i.guild, cfg, () => (what === 'reason' ? `✏️ ${tr('Case changed')} #${c.id}` : `🗑️ ${tr('Case deleted')} #${c.id}`), COLORS.note, () => [{ name: tr('Member'), value: `<@${c.user_id}>`, inline: true }, { name: tr('Moderator'), value: `${i.user}`, inline: true }, { name: tr('Before'), value: c.reason || '—' }, what === 'reason' && { name: tr('After'), value: reason }]);
        return done(i, what === 'reason' ? text(reason) : `🗑️ #${c.id}`);
      },
    },
    {
      data: new ContextMenuCommandBuilder().setName('Warn').setType(ApplicationCommandType.User).setDefaultMemberPermissions(P.ModerateMembers).setContexts(0),
      execute: (i, { cfg }) => {
        const ready = [...new Set(cfg.reasons.split('\n').map((r) => r.trim().slice(0, 100)).filter(Boolean))].slice(0, 24);
        return i.showModal(v2.form(`moderation:warn:${i.targetId}`, `${tr('Warn')} ${i.targetUser.username}`, [
          ready.length ? { id: 'ready', type: 'list', required: false, label: tr('Reason'), options: ready, placeholder: tr('Choose, or write below') } : null,
          { id: 'reason', type: 'long', max: 400, required: !ready.length, label: ready.length ? tr('Or your own words') : tr('Reason') }]));
      },
    },
    {
      data: new ContextMenuCommandBuilder().setName('History').setType(ApplicationCommandType.User).setDefaultMemberPermissions(P.ModerateMembers).setContexts(0),
      execute: (i) => history(i, i.targetUser),
    },
  ],
  async interactions(i, { cfg, args: [what, id] }) {
    if (what !== 'warn' || !i.isModalSubmit() || !/^\d{17,20}$/.test(id)) return;
    if (!i.memberPermissions.has(P.ModerateMembers)) return done(i, tr('You cannot do that.'));
    const a = v2.answers(i);
    const reason = [a.ready, a.reason?.trim()].filter(Boolean).join(' · ');
    if (!reason) return done(i, tr('Write a reason.'));
    return warn(i, cfg, await client.users.fetch(id), reason);
  },
};
