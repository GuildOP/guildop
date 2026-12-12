import { z } from 'zod';

const snowflake = z.string().regex(/^\d{17,20}$/);

export default {
  name: 'autoroles',
  title: { en: 'Auto roles', fr: 'Rôles automatiques' },
  description: { en: 'Give roles to members and bots as soon as they join.', fr: 'Donne des rôles aux membres et aux bots dès leur arrivée.' },
  schema: z.object({
    roles: z.array(snowflake).max(10).default([]),
    botRoles: z.array(snowflake).max(10).default([]),
  }),
  fields: [
    { key: 'roles', type: 'roles', label: { en: 'Roles for new members', fr: 'Rôles pour les nouveaux membres' } },
    { key: 'botRoles', type: 'roles', label: { en: 'Roles for new bots', fr: 'Rôles pour les nouveaux bots' } },
  ],
  events: {
    async guildMemberAdd({ cfg }, member) {
      const ids = (member.user.bot ? cfg.botRoles : cfg.roles).filter((id) => member.guild.roles.cache.has(id));
      if (ids.length) await member.roles.add(ids, 'GuildOP auto role');
    },
  },
};
