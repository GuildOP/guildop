import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { fill, tr } from '../i18n.js';

const snowflake = z.string().regex(/^\d{17,20}$/);

// XP needed to go from `level` to `level + 1`.
export const xpForNext = (level) => 5 * level * level + 50 * level + 100;
export function progress(xp) {
  let level = 0;
  let rest = xp;
  while (rest >= xpForNext(level)) rest -= xpForNext(level++);
  return { level, into: rest, needed: xpForNext(level) };
}
export const rankOf = (guildId, userId) =>
  get('SELECT COUNT(*) + 1 AS rank FROM levels WHERE guild_id = ? AND xp > (SELECT COALESCE(MAX(xp), 0) FROM levels WHERE guild_id = ? AND user_id = ?)', guildId, guildId, userId).rank;
export const statsOf = (guildId, userId) => {
  const row = get('SELECT xp, messages FROM levels WHERE guild_id = ? AND user_id = ?', guildId, userId) ?? { xp: 0, messages: 0 };
  return { ...row, ...progress(row.xp), rank: row.xp ? rankOf(guildId, userId) : null };
};
export const leaderboard = (guildId, limit = 10) =>
  all('SELECT user_id, xp, messages FROM levels WHERE guild_id = ? ORDER BY xp DESC LIMIT ?', guildId, limit).map((r) => ({ ...r, ...progress(r.xp) }));

export default {
  name: 'levels',
  title: { en: 'Levels', fr: 'Niveaux' },
  description: { en: 'Members earn XP by chatting. Shown on their profile.', fr: 'Les membres gagnent de l\'XP en discutant. Affiché sur leur profil.' },
  schema: z.object({
    xpMin: z.number().int().min(1).max(100).default(15),
    xpMax: z.number().int().min(1).max(100).default(25),
    cooldown: z.number().int().min(5).max(600).default(60),
    announce: z.boolean().default(true),
    announceChannel: snowflake.nullable().default(null),
    announceMessage: z.string().max(500).default('GG {user}, you reached **level {level}**!'),
    rewards: z.array(z.object({ level: z.number().int().min(1).max(500), roleId: snowflake })).max(25).default([]),
    ignoredChannels: z.array(snowflake).max(25).default([]),
  }),
  fields: [
    { key: 'xpMin', type: 'number', label: { en: 'Minimum XP per message', fr: 'XP minimum par message' } },
    { key: 'xpMax', type: 'number', label: { en: 'Maximum XP per message', fr: 'XP maximum par message' } },
    { key: 'cooldown', type: 'number', label: { en: 'Seconds between XP gains', fr: 'Secondes entre deux gains' } },
    { key: 'announce', type: 'bool', label: { en: 'Announce level ups', fr: 'Annoncer les montées de niveau' } },
    { key: 'announceChannel', type: 'channel', label: { en: 'Announcement channel (empty = same channel)', fr: "Salon d'annonce (vide = même salon)" } },
    { key: 'announceMessage', type: 'textarea', label: { en: 'Announcement message', fr: "Message d'annonce" }, help: { en: 'Variables: {user} {level}', fr: 'Variables : {user} {level}' } },
    { key: 'rewards', type: 'rewards', label: { en: 'Role rewards', fr: 'Rôles en récompense' } },
    { key: 'ignoredChannels', type: 'channels', label: { en: 'Channels that give no XP', fr: "Salons sans XP" } },
  ],
  events: {
    async messageCreate({ cfg, guildId }, message) {
      if (message.author.bot || !message.member || cfg.ignoredChannels.includes(message.channelId)) return;
      const now = Math.floor(Date.now() / 1000);
      const row = get('SELECT xp, level, last_xp_at FROM levels WHERE guild_id = ? AND user_id = ?', guildId, message.author.id);
      if (row && now - row.last_xp_at < cfg.cooldown) return;
      const lo = Math.min(cfg.xpMin, cfg.xpMax);
      const gain = lo + Math.floor(Math.random() * (Math.max(cfg.xpMin, cfg.xpMax) - lo + 1));
      const xp = (row?.xp ?? 0) + gain;
      const level = progress(xp).level;
      run(
        `INSERT INTO levels (guild_id, user_id, xp, level, messages, last_xp_at) VALUES (?, ?, ?, ?, 1, ?)
         ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = excluded.xp, level = excluded.level, messages = messages + 1, last_xp_at = excluded.last_xp_at`,
        guildId, message.author.id, xp, level, now,
      );
      if (level <= (row?.level ?? 0)) return;
      const earned = cfg.rewards.filter((r) => r.level <= level && message.guild.roles.cache.has(r.roleId)).map((r) => r.roleId);
      if (earned.length) await message.member.roles.add(earned, 'GuildOP level reward').catch(() => {});
      if (cfg.announce) {
        const ch = (cfg.announceChannel && message.guild.channels.cache.get(cfg.announceChannel)) || message.channel;
        await ch.send({ content: fill(cfg.announceMessage, { user: `<@${message.author.id}>`, level }), allowedMentions: { users: [message.author.id] } }).catch(() => {});
      }
    },
  },
  commands: [
    {
      data: new SlashCommandBuilder().setName('rank').setDescription('Show your level, or someone else\'s').setDescriptionLocalizations({ fr: 'Affiche ton niveau, ou celui de quelqu\'un' })
        .addUserOption((o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' })).setContexts(0),
      async execute(i) {
        const user = i.options.getUser('user') ?? i.user;
        const s = statsOf(i.guildId, user.id);
        const bar = '▰'.repeat(Math.round((s.into / s.needed) * 12)).padEnd(12, '▱');
        await i.reply({
          embeds: [new EmbedBuilder().setColor(0x5865f2).setAuthor({ name: user.username, iconURL: user.displayAvatarURL() })
            .setDescription(`**${tr({ en: 'Level', fr: 'Niveau' })} ${s.level}** · ${s.rank ? `#${s.rank}` : '—'}\n${bar} ${s.into}/${s.needed} XP\n${s.messages} ${tr({ en: 'messages', fr: 'messages' })}`)],
        });
      },
    },
    {
      data: new SlashCommandBuilder().setName('leaderboard').setDescription('Top members by XP').setDescriptionLocalizations({ fr: 'Meilleurs membres par XP' }).setContexts(0),
      async execute(i) {
        const rows = leaderboard(i.guildId, 10);
        const lines = rows.map((r, n) => `**${n + 1}.** <@${r.user_id}> · ${tr({ en: 'Level', fr: 'Niveau' })} ${r.level} · ${r.xp} XP`);
        await i.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('Leaderboard').setDescription(lines.join('\n') || '—')], allowedMentions: { parse: [] } });
      },
    },
  ],
};
