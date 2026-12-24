import { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, run } from '../db.js';
import { tr } from '../i18n.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const COLORS = { warn: 0xfee75c, kick: 0xf0b232, ban: 0xed4245, timeout: 0xeb459e };

export const actionsOf = (guildId, userId) =>
  all('SELECT id, mod_id, action, reason, created_at FROM mod_actions WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT 50', guildId, userId);

// Records the action, tells the log channel, and returns the row id.
async function record(i, cfg, user, action, reason, extra = '') {
  const now = Math.floor(Date.now() / 1000);
  const id = run('INSERT INTO mod_actions (guild_id, user_id, mod_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)', i.guildId, user.id, i.user.id, action, reason, now).lastInsertRowid;
  const ch = cfg.logChannel && i.guild.channels.cache.get(cfg.logChannel);
  if (ch?.isTextBased()) {
    await ch.send({
      embeds: [new EmbedBuilder().setColor(COLORS[action]).setTitle(`${action.toUpperCase()} #${id}`)
        .addFields({ name: tr({ en: 'Member', fr: 'Membre' }), value: `${user} (${user.id})`, inline: true }, { name: 'Moderator', value: `${i.user}`, inline: true }, { name: tr({ en: 'Reason', fr: 'Raison' }), value: (reason || '—') + extra })
        .setTimestamp()],
      allowedMentions: { parse: [] },
    }).catch(() => {});
  }
  return id;
}

const reasonOpt = (o) => o.setName('reason').setDescription('Reason').setDescriptionLocalizations({ fr: 'Raison' }).setMaxLength(400);
const userOpt = (o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' }).setRequired(true);
// Same rule as Discord itself: nobody acts on someone placed at their level or above.
const outranks = (i, member) => i.user.id === i.guild.ownerId || (member.id !== i.guild.ownerId && i.member.roles.highest.comparePositionTo(member.roles.highest) > 0);
const done = (i, text) => i.reply({ content: text, flags: 64 });

export default {
  name: 'moderation',
  botPermissions: ['Moderate Members', 'Kick Members', 'Ban Members'],
  title: { en: 'Moderation', fr: 'Modération' },
  description: { en: 'Warn, kick, ban and timeout with a case history and a log channel.', fr: 'Avertir, expulser, bannir et mettre en sourdine, avec historique et salon de logs.' },
  schema: z.object({
    logChannel: snowflake.nullable().default(null),
    dmUser: z.boolean().default(true),
  }),
  fields: [
    { key: 'logChannel', type: 'channel', label: { en: 'Moderation log channel', fr: 'Salon des logs de modération' } },
    { key: 'dmUser', type: 'bool', label: { en: 'Send the member a private message', fr: 'Envoyer un message privé au membre' } },
  ],
  commands: [
    {
      data: new SlashCommandBuilder().setName('warn').setDescription('Warn a member').setDescriptionLocalizations({ fr: 'Avertir un membre' })
        .addUserOption(userOpt).addStringOption((o) => reasonOpt(o).setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setContexts(0),
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const reason = i.options.getString('reason');
        if (user.bot) return done(i, tr({ en: 'You cannot warn a bot.', fr: 'Impossible d\'avertir un bot.' }));
        const id = await record(i, cfg, user, 'warn', reason);
        if (cfg.dmUser) await user.send(`⚠️ ${tr({ en: 'You were warned in', fr: 'Tu as reçu un avertissement dans' })} **${i.guild.name}**: ${reason}`).catch(() => {});
        await done(i, `✅ ${user.username} — warn #${id}`);
      },
    },
    {
      data: new SlashCommandBuilder().setName('warnings').setDescription('Show the history of a member').setDescriptionLocalizations({ fr: "Affiche l'historique d'un membre" })
        .addUserOption(userOpt).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setContexts(0),
      async execute(i) {
        const user = i.options.getUser('user');
        const rows = actionsOf(i.guildId, user.id).slice(0, 15);
        const lines = rows.map((r) => `\`#${r.id}\` **${r.action}** <t:${r.created_at}:d> — ${r.reason || '—'}`);
        await i.reply({ content: lines.join('\n') || tr({ en: 'Clean record.', fr: 'Dossier vierge.' }), flags: 64, allowedMentions: { parse: [] } });
      },
    },
    {
      data: new SlashCommandBuilder().setName('timeout').setDescription('Timeout a member').setDescriptionLocalizations({ fr: 'Mettre un membre en sourdine' })
        .addUserOption(userOpt)
        .addIntegerOption((o) => o.setName('minutes').setDescription('Duration in minutes (max 40320)').setMinValue(1).setMaxValue(40320).setRequired(true))
        .addStringOption(reasonOpt).setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).setContexts(0),
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const minutes = i.options.getInteger('minutes');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.moderatable || !outranks(i, member)) return done(i, tr({ en: 'I cannot timeout this member.', fr: 'Je ne peux pas mettre ce membre en sourdine.' }));
        await member.timeout(minutes * 60_000, reason || undefined);
        const id = await record(i, cfg, member.user, 'timeout', reason, ` (${minutes} min)`);
        await done(i, `✅ ${member.user.username} — timeout #${id}`);
      },
    },
    {
      data: new SlashCommandBuilder().setName('kick').setDescription('Kick a member').setDescriptionLocalizations({ fr: 'Expulser un membre' })
        .addUserOption(userOpt).addStringOption(reasonOpt).setDefaultMemberPermissions(PermissionFlagsBits.KickMembers).setContexts(0),
      async execute(i, { cfg }) {
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (!member?.kickable || !outranks(i, member)) return done(i, tr({ en: 'I cannot kick this member.', fr: 'Je ne peux pas expulser ce membre.' }));
        if (cfg.dmUser) await member.send(`👢 ${tr({ en: 'You were kicked from', fr: 'Tu as été expulsé de' })} **${i.guild.name}**: ${reason || '—'}`).catch(() => {});
        await member.kick(reason || undefined);
        const id = await record(i, cfg, member.user, 'kick', reason);
        await done(i, `✅ ${member.user.username} — kick #${id}`);
      },
    },
    {
      data: new SlashCommandBuilder().setName('ban').setDescription('Ban a member').setDescriptionLocalizations({ fr: 'Bannir un membre' })
        .addUserOption(userOpt).addStringOption(reasonOpt)
        .addIntegerOption((o) => o.setName('delete_days').setDescription('Delete messages from the last days (0-7)').setMinValue(0).setMaxValue(7))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).setContexts(0),
      async execute(i, { cfg }) {
        const user = i.options.getUser('user');
        const member = i.options.getMember('user');
        const reason = i.options.getString('reason') ?? '';
        if (member && (!member.bannable || !outranks(i, member))) return done(i, tr({ en: 'I cannot ban this member.', fr: 'Je ne peux pas bannir ce membre.' }));
        if (member && cfg.dmUser) await member.send(`🔨 ${tr({ en: 'You were banned from', fr: 'Tu as été banni de' })} **${i.guild.name}**: ${reason || '—'}`).catch(() => {});
        await i.guild.members.ban(user, { reason: reason || undefined, deleteMessageSeconds: (i.options.getInteger('delete_days') ?? 0) * 86400 });
        const id = await record(i, cfg, user, 'ban', reason);
        await done(i, `✅ ${user.username} — ban #${id}`);
      },
    },
  ],
};
