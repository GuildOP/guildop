import { z } from 'zod';

const snowflake = z.string().regex(/^\d{17,20}$/);

export default {
  name: 'autoroles',
  botPermissions: ['Manage Roles'],
  title: { en: 'Auto roles', fr: 'Rôles automatiques' },
  description: { en: 'Give roles to members and bots as soon as they join.', fr: 'Donne des rôles aux membres et aux bots dès leur arrivée.' },
  schema: z.object({
    roles: z.array(snowflake).max(10).default([]),
    botRoles: z.array(snowflake).max(10).default([]),
    delaySeconds: z.number().int().min(0).max(3600).default(0),
    minAccountDays: z.number().int().min(0).max(365).default(0),
    logChannel: snowflake.nullable().default(null),
  }),
  fields: [
    { key: 'roles', type: 'roles', label: { en: 'Roles for new members', fr: 'Rôles pour les nouveaux membres' } },
    { key: 'botRoles', type: 'roles', label: { en: 'Roles for new bots', fr: 'Rôles pour les nouveaux bots' } },
    { key: 'delaySeconds', type: 'number', label: { en: 'Wait this many seconds before giving the roles (0 = right away)', fr: 'Attendre ce nombre de secondes avant de donner les rôles (0 = tout de suite)' } },
    { key: 'minAccountDays', type: 'number', label: { en: 'Only give roles to accounts older than this many days (0 = all)', fr: 'Donner les rôles seulement aux comptes plus vieux que ce nombre de jours (0 = tous)' } },
    { key: 'logChannel', type: 'channel', label: { en: 'Log channel (optional)', fr: 'Salon de journal (optionnel)' } },
  ],
  events: {
    async guildMemberAdd({ cfg }, member) {
      if (cfg.minAccountDays && !member.user.bot && Date.now() - member.user.createdTimestamp < cfg.minAccountDays * 86_400_000) return;
      if (cfg.delaySeconds) await new Promise((r) => setTimeout(r, cfg.delaySeconds * 1000));
      if (!member.guild.members.cache.has(member.id)) return;
      const ids = (member.user.bot ? cfg.botRoles : cfg.roles).filter((id) => member.guild.roles.cache.has(id));
      if (!ids.length) return;
      await member.roles.add(ids, 'GuildOP auto role');
      const log = cfg.logChannel && member.guild.channels.cache.get(cfg.logChannel);
      await log?.send?.({ content: `➕ <@${member.id}> ${ids.map((r) => `<@&${r}>`).join(' ')}`, allowedMentions: { parse: [] } }).catch(() => {});
    },
  },
};
