import { z } from 'zod';

const snowflake = z.string().regex(/^\d{17,20}$/);

async function give(cfg, member) {
  if (cfg.minAccountDays && !member.user.bot && Date.now() - member.user.createdTimestamp < cfg.minAccountDays * 86_400_000) return;
  if (cfg.delaySeconds) await new Promise((r) => { setTimeout(r, cfg.delaySeconds * 1000); });
  if (!member.guild.members.cache.has(member.id)) return;
  const ids = (member.user.bot ? cfg.botRoles : cfg.roles).filter((id) => member.guild.roles.cache.has(id));
  if (!ids.length) return;
  await member.roles.add(ids, 'GuildOP auto role');
  const log = cfg.logChannel && member.guild.channels.cache.get(cfg.logChannel);
  await log?.send?.({ content: `➕ <@${member.id}> ${ids.map((r) => `<@&${r}>`).join(' ')}`, allowedMentions: { parse: [] } }).catch(() => {});
}
// Has not accepted the rules of the server yet.
const waiting = (cfg, member) => cfg.waitRules && member.pending && !member.user.bot;

export default {
  name: 'autoroles',
  botPermissions: ['Manage Roles'],
  title: { en: 'Auto roles' },
  description: { en: 'Give roles to members and bots as soon as they join.' },
  schema: z.object({
    roles: z.array(snowflake).max(10).default([]),
    botRoles: z.array(snowflake).max(10).default([]),
    delaySeconds: z.number().int().min(0).max(3600).default(0),
    waitRules: z.boolean().default(false),
    minAccountDays: z.number().int().min(0).max(365).default(0),
    logChannel: snowflake.nullable().default(null),
  }),
  fields: [
    { key: 'roles', type: 'roles', label: { en: 'Roles for new members' }, create: { name: { en: 'Member' } } },
    { key: 'botRoles', type: 'roles', label: { en: 'Roles for new bots' }, create: { name: { en: 'Bot' } } },
    { key: 'delaySeconds', type: 'number', label: { en: 'Wait this many seconds before giving the roles (0 = right away)' } },
    { key: 'waitRules', type: 'bool', label: { en: 'Wait until the member accepts the rules of the server' }, help: { en: 'For servers with the rules screening of Discord. Without it, a role given on arrival lets people skip the rules.' } },
    { key: 'minAccountDays', type: 'number', label: { en: 'Only give roles to accounts older than this many days (0 = all)' } },
    { key: 'logChannel', type: 'channel', label: { en: 'Log channel (optional)' }, create: { name: { en: 'join-log' }, private: true } },
  ],
  events: {
    async guildMemberAdd({ cfg }, member) { if (!waiting(cfg, member)) await give(cfg, member); },
    async guildMemberUpdate({ cfg }, before, after) { if (cfg.waitRules && before.pending && !after.pending) await give(cfg, after); },
  },
};
