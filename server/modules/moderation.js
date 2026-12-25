import { ApplicationCommandType, ContextMenuCommandBuilder, EmbedBuilder, PermissionFlagsBits as P, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { client } from '../discord.js';
import { durationText, parseDuration, suggestDurations } from '../duration.js';
import { inLocale, shared, tr } from '../i18n.js';
import { prefsOf } from '../members.js';
import { v2 } from '../v2.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const T = (en, fr) => tr({ en, fr });
const now = () => Math.floor(Date.now() / 1000);
const COLORS = { warn: 0xfee75c, kick: 0xf0b232, ban: 0xed4245, timeout: 0xeb459e, unban: 0x23a559, untimeout: 0x23a559, note: 0x80848e };
const NAMES = {
  warn: ['Warning', 'Avertissement'], kick: ['Kick', 'Expulsion'], ban: ['Ban', 'Bannissement'], timeout: ['Timeout', 'Sourdine'],
  unban: ['Unban', 'Débannissement'], untimeout: ['End of timeout', 'Fin de sourdine'], note: ['Staff note', "Note de l'équipe"],
};
const nameOf = (action) => (NAMES[action] ? T(...NAMES[action]) : action);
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
    { name: T('Member', 'Membre'), value: `${user} (${user.id})`, inline: true }, { name: T('Moderator', 'Modérateur'), value: `${modUser}`, inline: true },
    { name: T('Reason', 'Raison'), value: ((reason || '—') + extra()).slice(0, 1000) }]);
  return id;
}

// A private message in the language of the person who gets it.
const tell = (cfg, user, build) => (cfg.dmUser ? user.send(inLocale(prefsOf(user.id).locale ?? undefined, build)).catch(() => {}) : null);
// Same rule as Discord itself: nobody acts on someone placed at their level or above.
const outranks = (i, member) => i.user.id === i.guild.ownerId || (member.id !== i.guild.ownerId && i.member.roles.highest.comparePositionTo(member.roles.highest) > 0);
const done = (i, text) => i.reply({ content: text, flags: 64, allowedMentions: { parse: [] } });
const until = (text, seconds) => `${text} (${durationText(seconds)})`;

const reasonOpt = (o) => o.setName('reason').setDescription('Reason').setDescriptionLocalizations({ fr: 'Raison' }).setMaxLength(400).setAutocomplete(true);
const userOpt = (o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' }).setRequired(true);
const slash = (name, en, fr, perm) => new SlashCommandBuilder().setName(name).setDescription(en).setDescriptionLocalizations({ fr }).setDefaultMemberPermissions(perm).setContexts(0);

async function autocomplete(i, { cfg }) {
  const o = i.options.getFocused(true);
  if (o.name === 'duration') return i.respond(suggestDurations(o.value, i.commandName === 'ban' ? ['1d', '7d', '30d', '90d'] : ['5m', '10m', '1h', '6h', '1d', '7d', '28d']));
  const typed = o.value.toLowerCase();
  return i.respond(cfg.reasons.split('\n').map((r) => r.trim().slice(0, 100)).filter((r) => r && r.toLowerCase().includes(typed)).slice(0, 25).map((r) => ({ name: r, value: r })));
}

// ---- What the commands and the right-click menu share ---------------------------
async function warn(i, cfg, user, reason) {
  if (user.bot) return done(i, T('You cannot warn a bot.', "Impossible d'avertir un bot."));
  const member = i.guild.members.cache.get(user.id);
  if (member && !outranks(i, member)) return done(i, T('This member is at your level or above.', 'Ce membre est à ton niveau ou au-dessus.'));
  await i.deferReply({ flags: 64 });
  const id = await record(i.guild, cfg, user, i.user, 'warn', reason);
  await tell(cfg, user, () => `⚠️ ${T('You were warned in', 'Tu as reçu un avertissement dans')} **${i.guild.name}**: ${reason}`);
  const next = member && await escalate(i.guild, cfg, member);
  return i.editReply(`✅ ${user.username} · ${nameOf('warn')} #${id}${next ? `\n⚡ ${next}` : ''}`);
}

// "3 warnings in 30 days: timeout for 1 h". Returns what was done, in words.
async function escalate(guild, cfg, member) {
  const since = cfg.warnDays ? now() - cfg.warnDays * 86400 : 0;
  const n = get("SELECT COUNT(*) AS n FROM mod_actions WHERE guild_id = ? AND user_id = ? AND action = 'warn' AND created_at >= ?", guild.id, member.id, since).n;
  const step = cfg.steps.find((s) => s.count === n);
  if (!step) return null;
  const why = shared(() => T(`${n} warnings`, `${n} avertissements`))();
  const seconds = Math.min(MAX_TIMEOUT, step.minutes * 60);
  const able = { timeout: member.moderatable, kick: member.kickable, ban: member.bannable }[step.action];
  if (!able) return T(`${n} warnings, but I cannot act on this member.`, `${n} avertissements, mais je ne peux pas agir sur ce membre.`);
  await tell(cfg, member.user, () => `⚡ **${guild.name}**: ${T(`${n} warnings`, `${n} avertissements`)} · ${step.action === 'timeout' ? until(nameOf('timeout'), seconds) : nameOf(step.action)}`);
  if (step.action === 'timeout') await member.timeout(seconds * 1000, why);
  else if (step.action === 'kick') await member.kick(why);
  else await guild.members.ban(member, { reason: why });
  await record(guild, cfg, member.user, client.user, step.action, why, () => (step.action === 'timeout' ? ` (${durationText(seconds)})` : ''));
  return `${T(`${n} warnings`, `${n} avertissements`)} · ${step.action === 'timeout' ? until(nameOf('timeout'), seconds) : nameOf(step.action)}`;
}

function history(i, user) {
  const rows = actionsOf(i.guildId, user.id);
  const count = (a) => rows.filter((r) => r.action === a).length;
  const lines = rows.slice(0, 15).map((r) => `\`#${r.id}\` **${nameOf(r.action)}** <t:${r.created_at}:d> · <@${r.mod_id}>\n> ${(r.reason || '—').slice(0, 150)}`);
  const sum = ['warn', 'timeout', 'kick', 'ban'].filter(count).map((a) => `${nameOf(a)} × ${count(a)}`).join(' · ');
  return i.reply(v2.msg(v2.card({ color: rows.length ? COLORS.warn : COLORS.unban, parts: [
    v2.section(`### ${user}\n${rows.length ? sum : T('Clean record.', 'Dossier vierge.')}`, v2.thumb(user.displayAvatarURL({ size: 128 }), T('Avatar', 'Photo'))),
    lines.length ? v2.text(lines.join('\n')) : null, rows.length > 15 ? v2.text(`-# ${T('The last 15 are shown.', 'Les 15 derniers sont affichés.')}`) : null] }), { ephemeral: true }));
}

async function setLock(i, cfg, channel, locked, reason) {
  if (!channel.permissionOverwrites || !channel.permissionsFor(i.guild.members.me).has([P.ManageChannels, P.ViewChannel])) return done(i, T('I cannot change this channel. Give me Manage Channels.', 'Je ne peux pas modifier ce salon. Donne-moi Gérer les salons.'));
  const everyone = i.guild.roles.everyone;
  const saved = get('SELECT send, threads FROM channel_locks WHERE channel_id = ?', channel.id);
  if (locked === !!saved) return done(i, locked ? T('Already locked.', 'Déjà verrouillé.') : T('This channel was not locked with /lock.', "Ce salon n'a pas été verrouillé avec /lock."));
  await i.deferReply({ flags: 64 });
  const read = (flag) => { const o = channel.permissionOverwrites.cache.get(everyone.id); return o?.allow.has(flag) ? 'yes' : o?.deny.has(flag) ? 'no' : null; };
  if (locked) {
    // The bot keeps its voice, or its panels and logs would stop here too.
    await channel.permissionOverwrites.edit(i.guild.members.me, { SendMessages: true, SendMessagesInThreads: true });
    const before = [read(P.SendMessages), read(P.SendMessagesInThreads)];
    await channel.permissionOverwrites.edit(everyone, { SendMessages: false, SendMessagesInThreads: false }, { reason });
    run('INSERT OR REPLACE INTO channel_locks (channel_id, guild_id, send, threads) VALUES (?, ?, ?, ?)', channel.id, i.guildId, ...before);
  } else {
    const back = { yes: true, no: false };
    await channel.permissionOverwrites.edit(everyone, { SendMessages: back[saved.send] ?? null, SendMessagesInThreads: back[saved.threads] ?? null }, { reason });
    run('DELETE FROM channel_locks WHERE channel_id = ?', channel.id);
  }
  await shared(() => channel.send({ content: locked ? `🔒 ${T('This channel is locked.', 'Ce salon est verrouillé.')}${reason ? ` ${reason}` : ''}` : `🔓 ${T('This channel is open again.', 'Ce salon est de nouveau ouvert.')}`, allowedMentions: { parse: [] } }).catch(() => {}))();
  await log(i.guild, cfg, () => (locked ? `🔒 ${T('Channel locked', 'Salon verrouillé')}` : `🔓 ${T('Channel opened', 'Salon ouvert')}`), locked ? COLORS.kick : COLORS.unban, () => [{ name: T('Channel', 'Salon'), value: `${channel}`, inline: true }, { name: T('Moderator', 'Modérateur'), value: `${i.user}`, inline: true }, reason && { name: T('Reason', 'Raison'), value: reason }]);
  return i.editReply(locked ? `🔒 ${channel}` : `🔓 ${channel}`);
}

const channelOpt = (o) => o.setName('channel').setDescription('Channel (empty = this one)').setDescriptionLocalizations({ fr: 'Salon (vide = celui-ci)' }).addChannelTypes(0, 5, 15, 2, 13);

export default {
  name: 'moderation',
  memberLanguage: true,
  botPermissions: ['Moderate Members', 'Kick Members', 'Ban Members', 'Manage Messages', 'Manage Channels', 'Manage Nicknames'],
  title: { en: 'Moderation', fr: 'Modération' },
  description: { en: 'Warn, timeout, kick, ban, clean, lock and slow down, with a case history, a log channel and automatic sanctions.', fr: 'Avertir, mettre en sourdine, expulser, bannir, nettoyer, verrouiller et ralentir, avec historique, salon de logs et sanctions automatiques.' },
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
    { key: 'logChannel', type: 'channel', label: { en: 'Moderation log channel', fr: 'Salon des logs de modération' } },
    { key: 'dmUser', type: 'bool', label: { en: 'Send the member a private message', fr: 'Envoyer un message privé au membre' } },
    { key: 'reasons', type: 'textarea', label: { en: 'Ready-made reasons, one per line', fr: 'Raisons toutes prêtes, une par ligne' }, help: { en: 'Offered to your staff while they type a command.', fr: "Proposées à ton équipe pendant qu'elle écrit une commande." } },
    { type: 'group', label: { en: 'Automatic sanctions', fr: 'Sanctions automatiques' }, help: { en: 'Leave empty to decide each time yourself.', fr: 'Laisse vide pour décider toi-même chaque fois.' } },
    { key: 'warnDays', type: 'number', label: { en: 'Warnings count for (0 = forever)', fr: 'Les avertissements comptent pendant (0 = toujours)' } },
    { key: 'steps', type: 'list', idKey: 'key', itemLabel: 'count', max: 10, label: { en: 'Sanctions', fr: 'Sanctions' }, addLabel: { en: 'Add a sanction', fr: 'Ajouter une sanction' }, blank: { count: 3, action: 'timeout', minutes: 60 },
      fields: [
        { key: 'count', type: 'number', label: { en: 'At this number of warnings', fr: "À ce nombre d'avertissements" } },
        { key: 'action', type: 'select', label: { en: 'Do this', fr: 'Faire ceci' }, options: [{ value: 'timeout', label: { en: 'Timeout', fr: 'Mettre en sourdine' } }, { value: 'kick', label: { en: 'Kick', fr: 'Expulser' } }, { value: 'ban', label: { en: 'Ban', fr: 'Bannir' } }] },
        { key: 'minutes', type: 'number', unit: 'm', label: { en: 'Length of the timeout', fr: 'Durée de la sourdine' } },
      ] },
  ],
  presets: [
    { key: 'gentle', label: { en: 'Gentle', fr: 'Doux' }, config: { warnDays: 30, steps: [{ key: 'gentle3', count: 3, action: 'timeout', minutes: 60 }, { key: 'gentle5', count: 5, action: 'timeout', minutes: 1440 }] } },
    { key: 'firm', label: { en: 'Firm', fr: 'Ferme' }, config: { warnDays: 90, steps: [{ key: 'firm2', count: 2, action: 'timeout', minutes: 60 }, { key: 'firm3', count: 3, action: 'timeout', minutes: 1440 }, { key: 'firm4', count: 4, action: 'kick', minutes: 60 }, { key: 'firm5', count: 5, action: 'ban', minutes: 60 }] } },
    { key: 'none', label: { en: 'No automatic sanction', fr: 'Aucune sanction automatique' }, config: { steps: [] } },
  ],
  jobs: [{
    // Temporary bans that are over.
    every: 60_000,
    async run({ cfg, guildId }) {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return;
      for (const b of all('SELECT user_id FROM temp_bans WHERE guild_id = ? AND until <= ? LIMIT 20', guildId, now())) {
        const ok = await guild.members.unban(b.user_id, 'End of a temporary ban').then(() => true, (e) => { if (e.code === 10026) return false; throw e; });
        run('DELETE FROM temp_bans WHERE guild_id = ? AND user_id = ?', guildId, b.user_id);
        if (ok) await record(guild, cfg, await client.users.fetch(b.user_id), client.user, 'unban', shared(() => T('The ban is over', 'Le bannissement est terminé'))());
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
      data: slash('warn', 'Warn a member', 'Avertir un membre', P.ModerateMembers).addUserOption(userOpt).addStringOption((o) => reasonOpt(o).setRequired(true)), autocomplete,
      execute: (i, { cfg }) => warn(i, cfg, i.options.getUser('user'), i.options.getString('reason')),
    },
    {
      data: slash('warnings', 'Show the history of a member', "Affiche l'historique d'un membre", P.ModerateMembers).addUserOption(userOpt),
      execute: (i) => history(i, i.options.getUser('user')),
    },
    {
      data: slash('timeout', 'Timeout a member', 'Mettre un membre en sourdine', P.ModerateMembers).addUserOption(userOpt)
        .addStringOption((o) => o.setName('duration').setDescription('10m, 1h, 2d (28 days at most)').setDescriptionLocalizations({ fr: '10m, 1h, 2j (28 jours au maximum)' }).setRequired(true).setMaxLength(20).setAutocomplete(true)).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const seconds = parseDuration(i.options.getString('duration'));
        const reason = i.options.getString('reason') ?? '';
        if (!seconds || seconds > MAX_TIMEOUT) return done(i, T('Write a length like 10m, 1h or 2d, 28 days at most.', 'Écris une durée comme 10m, 1h ou 2j, 28 jours au maximum.'));
        if (!member?.moderatable || !outranks(i, member)) return done(i, T('I cannot timeout this member.', 'Je ne peux pas mettre ce membre en sourdine.'));
        await i.deferReply({ flags: 64 });
        await member.timeout(seconds * 1000, reason || undefined);
        await tell(cfg, member.user, () => `🔇 ${until(T('Timeout in', 'Sourdine dans'), seconds)} **${i.guild.name}**: ${reason || '—'}`);
        const id = await record(i.guild, cfg, member.user, i.user, 'timeout', reason, () => ` (${durationText(seconds)})`);
        await i.editReply(`✅ ${member.user.username} · ${until(nameOf('timeout'), seconds)} #${id}`);
      },
    },
    {
      data: slash('untimeout', 'End the timeout of a member', "Terminer la sourdine d'un membre", P.ModerateMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.isCommunicationDisabled?.()) return done(i, T('This member is not in timeout.', "Ce membre n'est pas en sourdine."));
        if (!member.moderatable || !outranks(i, member)) return done(i, T('I cannot act on this member.', 'Je ne peux pas agir sur ce membre.'));
        await i.deferReply({ flags: 64 });
        await member.timeout(null, reason || undefined);
        const id = await record(i.guild, cfg, member.user, i.user, 'untimeout', reason);
        await i.editReply(`✅ ${member.user.username} · ${nameOf('untimeout')} #${id}`);
      },
    },
    {
      data: slash('kick', 'Kick a member', 'Expulser un membre', P.KickMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.kickable || !outranks(i, member)) return done(i, T('I cannot kick this member.', 'Je ne peux pas expulser ce membre.'));
        await i.deferReply({ flags: 64 });
        await tell(cfg, member.user, () => `👢 ${T('You were kicked from', 'Tu as été expulsé de')} **${i.guild.name}**: ${reason || '—'}`);
        await member.kick(reason || undefined);
        const id = await record(i.guild, cfg, member.user, i.user, 'kick', reason);
        await i.editReply(`✅ ${member.user.username} · ${nameOf('kick')} #${id}`);
      },
    },
    {
      data: slash('ban', 'Ban someone, for good or for a while', "Bannir quelqu'un, pour toujours ou pour un temps", P.BanMembers).addUserOption(userOpt).addStringOption(reasonOpt)
        .addStringOption((o) => o.setName('duration').setDescription('7d, 30d (empty = for good)').setDescriptionLocalizations({ fr: '7j, 30j (vide = pour toujours)' }).setMaxLength(20).setAutocomplete(true))
        .addIntegerOption((o) => o.setName('delete_days').setDescription('Delete messages from the last days (0-7)').setDescriptionLocalizations({ fr: 'Supprimer les messages des derniers jours (0 à 7)' }).setMinValue(0).setMaxValue(7)), autocomplete,
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        const typed = i.options.getString('duration');
        const seconds = typed ? parseDuration(typed, 'd') : 0;
        if (typed && !seconds) return done(i, T('Write a length like 1d or 30d, or leave it empty.', 'Écris une durée comme 1j ou 30j, ou laisse vide.'));
        if (member && (!member.bannable || !outranks(i, member))) return done(i, T('I cannot ban this member.', 'Je ne peux pas bannir ce membre.'));
        await i.deferReply({ flags: 64 });
        const end = seconds ? now() + seconds : null;
        if (member) await tell(cfg, member.user, () => `🔨 ${T('You were banned from', 'Tu as été banni de')} **${i.guild.name}**: ${reason || '—'}${end ? `\n${T('Until', "Jusqu'au")} <t:${end}:f>` : ''}`);
        await i.guild.members.ban(user, { reason: reason || undefined, deleteMessageSeconds: (i.options.getInteger('delete_days') ?? 0) * 86400 });
        run('DELETE FROM temp_bans WHERE guild_id = ? AND user_id = ?', i.guildId, user.id);
        if (end) run('INSERT INTO temp_bans (guild_id, user_id, until) VALUES (?, ?, ?)', i.guildId, user.id, end);
        const id = await record(i.guild, cfg, user, i.user, 'ban', reason, () => (end ? ` (${durationText(seconds)})` : ''));
        await i.editReply(`✅ ${user.username} · ${nameOf('ban')} #${id}${end ? ` · <t:${end}:R>` : ''}`);
      },
    },
    {
      data: slash('unban', 'Unban someone (paste their ID)', "Débannir quelqu'un (colle son identifiant)", P.BanMembers).addUserOption(userOpt).addStringOption(reasonOpt), autocomplete,
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const reason = i.options.getString('reason') ?? '';
        await i.deferReply({ flags: 64 });
        try { await i.guild.members.unban(user, reason || undefined); } catch (e) {
          if (e.code === 10026) return i.editReply(T('This person is not banned.', "Cette personne n'est pas bannie."));
          throw e;
        }
        const id = await record(i.guild, cfg, user, i.user, 'unban', reason);
        return i.editReply(`✅ ${user.username} · ${nameOf('unban')} #${id}`);
      },
    },
    {
      data: slash('purge', 'Delete many messages of this channel', 'Supprimer plusieurs messages de ce salon', P.ManageMessages)
        .addIntegerOption((o) => o.setName('count').setDescription('How many recent messages to look at (1-100)').setDescriptionLocalizations({ fr: 'Combien de messages récents regarder (1 à 100)' }).setMinValue(1).setMaxValue(100).setRequired(true))
        .addUserOption((o) => o.setName('user').setDescription('Only from this person').setDescriptionLocalizations({ fr: 'Seulement de cette personne' }))
        .addStringOption((o) => o.setName('only').setDescription('Only this kind').setDescriptionLocalizations({ fr: 'Seulement ce genre' }).addChoices({ name: 'Bots', value: 'bots' }, { name: 'Links', name_localizations: { fr: 'Liens' }, value: 'links' }, { name: 'Images and files', name_localizations: { fr: 'Images et fichiers' }, value: 'files' })),
      async execute(i, { cfg }) {
        if (!i.channel?.bulkDelete || !i.appPermissions.has([P.ManageMessages, P.ReadMessageHistory])) return done(i, T('I cannot delete messages here.', 'Je ne peux pas supprimer de messages ici.'));
        await i.deferReply({ flags: 64 });
        const who = i.options.getUser('user'), only = i.options.getString('only');
        const found = [...(await i.channel.messages.fetch({ limit: i.options.getInteger('count') })).values()].filter((m) => !m.pinned && (!who || m.author.id === who.id)
          && (only !== 'bots' || m.author.bot) && (only !== 'links' || /https?:\/\//.test(m.content)) && (only !== 'files' || m.attachments.size));
        // Discord refuses to delete in bulk what is older than 14 days.
        const fresh = found.filter((m) => Date.now() - m.createdTimestamp < 14 * 86_400_000 - 60_000);
        const n = fresh.length ? (await i.channel.bulkDelete(fresh, true)).size : 0;
        if (n) await log(i.guild, cfg, () => `🧹 ${T('Messages deleted', 'Messages supprimés')}`, COLORS.kick, () => [{ name: T('Channel', 'Salon'), value: `${i.channel}`, inline: true }, { name: T('Moderator', 'Modérateur'), value: `${i.user}`, inline: true }, { name: T('Messages', 'Messages'), value: String(n), inline: true }, who && { name: T('Member', 'Membre'), value: `${who}`, inline: true }]);
        await i.editReply(`🧹 ${T(`${n} deleted.`, `${n} supprimés.`)}${found.length > fresh.length ? ` ${T(`${found.length - fresh.length} are older than 14 days: Discord does not allow it.`, `${found.length - fresh.length} ont plus de 14 jours : Discord ne le permet pas.`)}` : ''}`);
      },
    },
    {
      data: slash('slowmode', 'Make people wait between two messages', 'Faire attendre entre deux messages', P.ManageChannels)
        .addStringOption((o) => o.setName('duration').setDescription('5s, 1m, 1h (0 = off, 6h at most)').setDescriptionLocalizations({ fr: '5s, 1m, 1h (0 = désactivé, 6h au maximum)' }).setRequired(true).setMaxLength(10)).addChannelOption(channelOpt),
      async execute(i) {
        const ch = i.options.getChannel('channel') ?? i.channel;
        const seconds = parseDuration(i.options.getString('duration'), 's');
        if (seconds === null || seconds > 21600) return done(i, T('Write a length like 5s, 1m or 1h, 6 hours at most.', 'Écris une durée comme 5s, 1m ou 1h, 6 heures au maximum.'));
        if (!ch.setRateLimitPerUser || !ch.permissionsFor(i.guild.members.me)?.has(P.ManageChannels)) return done(i, T('I cannot change this channel.', 'Je ne peux pas modifier ce salon.'));
        await ch.setRateLimitPerUser(seconds, i.user.username);
        return done(i, `🐢 ${ch} · ${seconds ? durationText(seconds) : T('off', 'désactivé')}`);
      },
    },
    {
      data: slash('lock', 'Stop everyone from writing in a channel', "Empêcher tout le monde d'écrire dans un salon", P.ManageChannels).addChannelOption(channelOpt).addStringOption(reasonOpt), autocomplete,
      execute: (i, { cfg }) => setLock(i, cfg, i.options.getChannel('channel') ?? i.channel, true, i.options.getString('reason') ?? ''),
    },
    {
      data: slash('unlock', 'Open a channel again', 'Rouvrir un salon', P.ManageChannels).addChannelOption(channelOpt),
      execute: (i, { cfg }) => setLock(i, cfg, i.options.getChannel('channel') ?? i.channel, false, ''),
    },
    {
      data: slash('note', 'Write a staff note about a member (they are not told)', "Écrire une note d'équipe sur un membre (il n'est pas averti)", P.ModerateMembers).addUserOption(userOpt)
        .addStringOption((o) => o.setName('text').setDescription('The note').setDescriptionLocalizations({ fr: 'La note' }).setRequired(true).setMaxLength(400)),
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const id = await record(i.guild, cfg, user, i.user, 'note', i.options.getString('text'));
        await done(i, `📝 ${user.username} · ${nameOf('note')} #${id}`);
      },
    },
    {
      data: slash('nick', 'Change or remove the nickname of a member', "Changer ou retirer le surnom d'un membre", P.ManageNicknames).addUserOption(userOpt)
        .addStringOption((o) => o.setName('name').setDescription('New nickname (empty = remove it)').setDescriptionLocalizations({ fr: 'Nouveau surnom (vide = le retirer)' }).setMaxLength(32)),
      async execute(i) {
        const member = i.options.getMember('user');
        if (!member?.manageable || !outranks(i, member)) return done(i, T('I cannot rename this member.', 'Je ne peux pas renommer ce membre.'));
        await member.setNickname(i.options.getString('name'), i.user.username);
        return done(i, `✅ ${member.user.username} → ${i.options.getString('name') ?? T('no nickname', 'aucun surnom')}`);
      },
    },
    {
      data: slash('case', 'Read, correct or delete a case', 'Lire, corriger ou supprimer un dossier', P.ModerateMembers)
        .addSubcommand((s) => s.setName('show').setDescription('Read a case').setDescriptionLocalizations({ fr: 'Lire un dossier' }).addIntegerOption((o) => o.setName('number').setDescription('Case number').setDescriptionLocalizations({ fr: 'Numéro du dossier' }).setRequired(true).setMinValue(1)))
        .addSubcommand((s) => s.setName('reason').setDescription('Change the reason').setDescriptionLocalizations({ fr: 'Changer la raison' }).addIntegerOption((o) => o.setName('number').setDescription('Case number').setDescriptionLocalizations({ fr: 'Numéro du dossier' }).setRequired(true).setMinValue(1)).addStringOption((o) => reasonOpt(o).setRequired(true)))
        .addSubcommand((s) => s.setName('delete').setDescription('Delete a case').setDescriptionLocalizations({ fr: 'Supprimer un dossier' }).addIntegerOption((o) => o.setName('number').setDescription('Case number').setDescriptionLocalizations({ fr: 'Numéro du dossier' }).setRequired(true).setMinValue(1))), autocomplete,
      async execute(i, { cfg }) {
        const c = get('SELECT * FROM mod_actions WHERE id = ? AND guild_id = ?', i.options.getInteger('number'), i.guildId);
        if (!c) return done(i, T('No case has this number.', 'Aucun dossier ne porte ce numéro.'));
        const what = i.options.getSubcommand();
        const text = (reason = c.reason) => `**${nameOf(c.action)} #${c.id}** · <@${c.user_id}> · <t:${c.created_at}:f>\n${T('By', 'Par')} <@${c.mod_id}>\n> ${reason || '—'}`;
        if (what === 'show') return done(i, text());
        // Moderators correct their own cases; the others need Manage Server.
        if (c.mod_id !== i.user.id && !i.memberPermissions.has(P.ManageGuild)) return done(i, T('Only its author or an admin can change this case.', 'Seul son auteur ou un admin peut modifier ce dossier.'));
        const reason = i.options.getString('reason');
        if (what === 'reason') run('UPDATE mod_actions SET reason = ? WHERE id = ?', reason, c.id);
        else run('DELETE FROM mod_actions WHERE id = ?', c.id);
        await log(i.guild, cfg, () => (what === 'reason' ? `✏️ ${T('Case changed', 'Dossier modifié')} #${c.id}` : `🗑️ ${T('Case deleted', 'Dossier supprimé')} #${c.id}`), COLORS.note, () => [{ name: T('Member', 'Membre'), value: `<@${c.user_id}>`, inline: true }, { name: T('Moderator', 'Modérateur'), value: `${i.user}`, inline: true }, { name: T('Before', 'Avant'), value: c.reason || '—' }, what === 'reason' && { name: T('After', 'Après'), value: reason }]);
        return done(i, what === 'reason' ? text(reason) : `🗑️ #${c.id}`);
      },
    },
    {
      data: new ContextMenuCommandBuilder().setName('Warn').setNameLocalizations({ fr: 'Avertir' }).setType(ApplicationCommandType.User).setDefaultMemberPermissions(P.ModerateMembers).setContexts(0),
      execute: (i, { cfg }) => {
        const ready = [...new Set(cfg.reasons.split('\n').map((r) => r.trim().slice(0, 100)).filter(Boolean))].slice(0, 24);
        return i.showModal(v2.form(`moderation:warn:${i.targetId}`, `${T('Warn', 'Avertir')} ${i.targetUser.username}`, [
          ready.length ? { id: 'ready', type: 'list', required: false, label: T('Reason', 'Raison'), options: ready, placeholder: T('Choose, or write below', 'Choisis, ou écris plus bas') } : null,
          { id: 'reason', type: 'long', max: 400, required: !ready.length, label: ready.length ? T('Or your own words', 'Ou tes propres mots') : T('Reason', 'Raison') }]));
      },
    },
    {
      data: new ContextMenuCommandBuilder().setName('History').setNameLocalizations({ fr: 'Historique' }).setType(ApplicationCommandType.User).setDefaultMemberPermissions(P.ModerateMembers).setContexts(0),
      execute: (i) => history(i, i.targetUser),
    },
  ],
  async interactions(i, { cfg, args: [what, id] }) {
    if (what !== 'warn' || !i.isModalSubmit() || !/^\d{17,20}$/.test(id)) return;
    if (!i.memberPermissions.has(P.ModerateMembers)) return done(i, T('You cannot do that.', 'Tu ne peux pas faire cela.'));
    const a = v2.answers(i);
    const reason = [a.ready, a.reason?.trim()].filter(Boolean).join(' · ');
    if (!reason) return done(i, T('Write a reason.', 'Écris une raison.'));
    return warn(i, cfg, await client.users.fetch(id), reason);
  },
};
