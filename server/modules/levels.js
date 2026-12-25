import { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { all, get, run } from '../db.js';
import { fill, tr } from '../i18n.js';
import { v2 } from '../v2.js';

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
export const statsHidden = (userId) => get('SELECT show_stats FROM profiles WHERE user_id = ?', userId)?.show_stats === 0;
export const leaderboard = (guildId, limit = 10) =>
  // People who hid their level on their profile are left out.
  all('SELECT l.user_id, l.xp, l.messages FROM levels l LEFT JOIN profiles p ON p.user_id = l.user_id WHERE l.guild_id = ? AND COALESCE(p.show_stats, 1) = 1 ORDER BY l.xp DESC LIMIT ?', guildId, limit).map((r) => ({ ...r, ...progress(r.xp) }));

// Total XP needed to reach a level.
export const xpOf = (level) => { let sum = 0; for (let n = 0; n < level; n++) sum += xpForNext(n); return sum; };

// The reward roles of a level. `down` also takes back the ones above it, when an admin lowers someone.
async function giveRewards(cfg, member, level, down = false) {
  const mine = cfg.rewards.filter((r) => r.level <= level && member.guild.roles.cache.has(r.roleId)).sort((a, b) => b.level - a.level).map((r) => r.roleId);
  const give = (cfg.stackRewards ? mine : mine.slice(0, 1)).filter((r) => !member.roles.cache.has(r));
  if (give.length) await member.roles.add(give, 'GuildOP level reward').catch(() => {});
  const keep = new Set(cfg.stackRewards ? mine : mine.slice(0, 1));
  const old = cfg.rewards.filter((r) => !keep.has(r.roleId) && member.roles.cache.has(r.roleId) && (down || !cfg.stackRewards)).map((r) => r.roleId);
  if (old.length) await member.roles.remove(old, 'GuildOP level reward').catch(() => {});
}

function levelMessage(cfg, user, level) {
  const body = fill(cfg.announceMessage, { user: `<@${user.id}>`, level });
  return cfg.style === 'card'
    ? v2.msg(v2.card({ color: v2.hex(cfg.color), parts: [v2.section(`### ⬆️ ${tr({ en: 'Level', fr: 'Niveau' })} ${level}\n${body}`, v2.thumb(user.displayAvatarURL({ size: 128 }), tr({ en: 'Avatar', fr: 'Photo de profil' })))] }), { users: [user.id] })
    : { content: body, allowedMentions: { users: [user.id] } };
}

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
    noXpRoles: z.array(snowflake).max(10).default([]),
    boostRoles: z.array(snowflake).max(10).default([]),
    boostFactor: z.number().min(1).max(5).default(1.5),
    stackRewards: z.boolean().default(true),
    style: z.enum(['card', 'text']).default('card'),
    color: z.string().regex(/^#[0-9a-f]{6}$/i).default('#5865f2'),
  }),
  fields: [
    { key: 'xpMin', type: 'number', label: { en: 'Minimum XP per message', fr: 'XP minimum par message' } },
    { key: 'xpMax', type: 'number', label: { en: 'Maximum XP per message', fr: 'XP maximum par message' } },
    { key: 'cooldown', type: 'number', unit: 's', label: { en: 'Time between two XP gains', fr: "Temps entre deux gains d'XP" } },
    { key: 'announce', type: 'bool', label: { en: 'Announce level ups', fr: 'Annoncer les montées de niveau' } },
    { key: 'announceChannel', type: 'channel', label: { en: 'Announcement channel (empty = same channel)', fr: "Salon d'annonce (vide = même salon)" } },
    { key: 'announceMessage', type: 'textarea', label: { en: 'Announcement message', fr: "Message d'annonce" }, help: { en: 'Variables: {user} {level}', fr: 'Variables : {user} {level}' } },
    { key: 'style', type: 'select', label: { en: 'Level-up message look', fr: 'Apparence du message de niveau' }, options: [{ value: 'card', label: { en: 'Card (Components V2)', fr: 'Carte (Components V2)' } }, { value: 'text', label: { en: 'Plain text', fr: 'Texte simple' } }] },
    { key: 'color', type: 'color', label: { en: 'Card color', fr: 'Couleur de la carte' } },
    { key: 'noXpRoles', type: 'roles', label: { en: 'Roles that earn no XP', fr: "Rôles qui ne gagnent pas d'XP" } },
    { key: 'boostRoles', type: 'roles', label: { en: 'Roles that earn more XP (boosters, supporters)', fr: "Rôles qui gagnent plus d'XP (boosters, soutiens)" } },
    { key: 'boostFactor', type: 'number', label: { en: 'XP multiplier for those roles (1 to 5)', fr: "Multiplicateur d'XP pour ces rôles (1 à 5)" } },
    { key: 'stackRewards', type: 'bool', label: { en: 'Keep older reward roles (off = only the highest one)', fr: 'Garder les anciens rôles de récompense (désactivé = seulement le plus haut)' } },
    { key: 'rewards', type: 'rewards', label: { en: 'Role rewards', fr: 'Rôles en récompense' } },
    { key: 'ignoredChannels', type: 'channels', label: { en: 'Channels that give no XP', fr: "Salons sans XP" } },
  ],
  presets: [
    { key: 'slow', label: { en: 'Slow', fr: 'Lent' }, help: { en: 'Levels mean something', fr: 'Les niveaux se méritent' }, config: { xpMin: 5, xpMax: 12, cooldown: 90 } },
    { key: 'normal', label: { en: 'Normal', fr: 'Normal' }, config: { xpMin: 15, xpMax: 25, cooldown: 60 } },
    { key: 'fast', label: { en: 'Fast', fr: 'Rapide' }, help: { en: 'For a small or new server', fr: 'Pour un petit ou un nouveau serveur' }, config: { xpMin: 30, xpMax: 50, cooldown: 30 } },
  ],
  previews: ({ cfg, member }) => (cfg.announce ? [{ label: { en: 'Level up', fr: 'Montée de niveau' }, payload: () => levelMessage(cfg, member.user, 5) }] : []),
  actions: [{
    key: 'leaderboard',
    channel: true, preview: true,
    label: { en: 'Post the leaderboard', fr: 'Publier le classement' },
    help: { en: 'Posts the top 10. Publish again in the same channel to refresh it.', fr: 'Publie le top 10. Publie de nouveau dans le même salon pour le rafraîchir.' },
    async run({ cfg, guildId, publish }) {
      const rows = leaderboard(guildId, 10);
      const medal = ['🥇', '🥈', '🥉'];
      const lines = rows.map((r, n) => `${medal[n] ?? `**${n + 1}.**`} <@${r.user_id}> · ${tr({ en: 'Level', fr: 'Niveau' })} ${r.level} · ${r.xp} XP`).join('\n') || '—';
      await publish(v2.msg(v2.card({ color: v2.hex(cfg.color), parts: [v2.text(`## 🏆 ${tr({ en: 'Leaderboard', fr: 'Classement' })}\n${lines}`), v2.text(`-# ${tr({ en: 'Updated', fr: 'Mis à jour' })} <t:${Math.floor(Date.now() / 1000)}:R>`)] })));
    },
  }],
  events: {
    async messageCreate({ cfg, guildId }, message) {
      if (message.author.bot || !message.member || cfg.ignoredChannels.includes(message.channelId) || cfg.noXpRoles.some((r) => message.member.roles.cache.has(r))) return;
      const now = Math.floor(Date.now() / 1000);
      const row = get('SELECT xp, level, last_xp_at FROM levels WHERE guild_id = ? AND user_id = ?', guildId, message.author.id);
      if (row && now - row.last_xp_at < cfg.cooldown) return;
      const lo = Math.min(cfg.xpMin, cfg.xpMax);
      const base = lo + Math.floor(Math.random() * (Math.max(cfg.xpMin, cfg.xpMax) - lo + 1));
      const gain = Math.round(base * (cfg.boostRoles.some((r) => message.member.roles.cache.has(r)) ? cfg.boostFactor : 1));
      const xp = (row?.xp ?? 0) + gain;
      const level = progress(xp).level;
      run(
        `INSERT INTO levels (guild_id, user_id, xp, level, messages, last_xp_at) VALUES (?, ?, ?, ?, 1, ?)
         ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = excluded.xp, level = excluded.level, messages = messages + 1, last_xp_at = excluded.last_xp_at`,
        guildId, message.author.id, xp, level, now,
      );
      if (level <= (row?.level ?? 0)) return;
      await giveRewards(cfg, message.member, level);
      if (cfg.announce) {
        const ch = (cfg.announceChannel && message.guild.channels.cache.get(cfg.announceChannel)) || message.channel;
        await ch.send(levelMessage(cfg, message.author, level)).catch(() => {});
      }
    },
  },
  commands: [
    {
      data: new SlashCommandBuilder().setName('xp').setDescription('Give, remove or set the XP of a member').setDescriptionLocalizations({ fr: "Donner, retirer ou fixer l'XP d'un membre" }).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(0)
        .addStringOption((o) => o.setName('action').setDescription('What to do').setDescriptionLocalizations({ fr: 'Quoi faire' }).setRequired(true).addChoices({ name: 'Give', name_localizations: { fr: 'Donner' }, value: 'add' }, { name: 'Remove', name_localizations: { fr: 'Retirer' }, value: 'remove' }, { name: 'Set', name_localizations: { fr: 'Fixer' }, value: 'set' }, { name: 'Set the level', name_localizations: { fr: 'Fixer le niveau' }, value: 'level' }))
        .addUserOption((o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' }).setRequired(true))
        .addIntegerOption((o) => o.setName('amount').setDescription('XP, or the level').setDescriptionLocalizations({ fr: "L'XP, ou le niveau" }).setRequired(true).setMinValue(0).setMaxValue(10_000_000)),
      async execute(i, { cfg }) {
        const user = i.options.getUser('user'), member = i.options.getMember('user');
        const action = i.options.getString('action'), n = i.options.getInteger('amount');
        if (user.bot) return i.reply({ content: tr({ en: 'Bots have no level.', fr: "Les bots n'ont pas de niveau." }), flags: 64 });
        const before = get('SELECT xp FROM levels WHERE guild_id = ? AND user_id = ?', i.guildId, user.id)?.xp ?? 0;
        const xp = Math.max(0, action === 'add' ? before + n : action === 'remove' ? before - n : action === 'level' ? xpOf(Math.min(n, 500)) : n);
        const { level } = progress(xp);
        run('INSERT INTO levels (guild_id, user_id, xp, level) VALUES (?, ?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = excluded.xp, level = excluded.level', i.guildId, user.id, xp, level);
        await i.reply({ content: `✅ ${user} · ${tr({ en: 'Level', fr: 'Niveau' })} ${level} · ${xp} XP`, flags: 64, allowedMentions: { parse: [] } });
        if (member) await giveRewards(cfg, member, level, true);
      },
    },
    {
      data: new SlashCommandBuilder().setName('rank').setDescription('Show your level, or someone else\'s').setDescriptionLocalizations({ fr: 'Affiche ton niveau, ou celui de quelqu\'un' })
        .addUserOption((o) => o.setName('user').setDescription('Member').setDescriptionLocalizations({ fr: 'Membre' })).setContexts(0),
      async execute(i) {
        const user = i.options.getUser('user') ?? i.user;
        if (user.id !== i.user.id && statsHidden(user.id)) return i.reply({ content: tr({ en: 'This member hides their level.', fr: 'Ce membre cache son niveau.' }), flags: 64 });
        const s = statsOf(i.guildId, user.id);
        await i.reply({
          embeds: [new EmbedBuilder().setColor(0x5865f2).setAuthor({ name: user.username, iconURL: user.displayAvatarURL() })
            .setDescription(`**${tr({ en: 'Level', fr: 'Niveau' })} ${s.level}** · ${s.rank ? `#${s.rank}` : '—'}\n${v2.bar(s.into, s.needed, { after: ' ' })}${s.into}/${s.needed} XP\n${s.messages} ${tr({ en: 'messages', fr: 'messages' })}`)],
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
