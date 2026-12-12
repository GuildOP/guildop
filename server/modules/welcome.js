import { EmbedBuilder } from 'discord.js';
import { z } from 'zod';
import { fill } from '../i18n.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const text = (max, def = '') => z.string().max(max).default(def);

export default {
  name: 'welcome',
  title: { en: 'Welcome & goodbye', fr: 'Bienvenue et au revoir' },
  description: { en: 'Greet new members and say goodbye when they leave.', fr: 'Accueille les nouveaux membres et dit au revoir quand ils partent.' },
  schema: z.object({
    welcomeChannel: snowflake.nullable().default(null),
    welcomeMessage: text(1500, 'Welcome {user} to **{server}**! You are member #{memberCount}.'),
    useEmbed: z.boolean().default(true),
    dmMessage: text(1500),
    goodbyeChannel: snowflake.nullable().default(null),
    goodbyeMessage: text(1500, '**{username}** left the server.'),
  }),
  fields: [
    { key: 'welcomeChannel', type: 'channel', label: { en: 'Welcome channel', fr: 'Salon de bienvenue' } },
    { key: 'welcomeMessage', type: 'textarea', label: { en: 'Welcome message', fr: 'Message de bienvenue' }, help: { en: 'Variables: {user} {username} {server} {memberCount}', fr: 'Variables : {user} {username} {server} {memberCount}' } },
    { key: 'useEmbed', type: 'bool', label: { en: 'Send as a card (embed)', fr: 'Envoyer en carte (embed)' } },
    { key: 'dmMessage', type: 'textarea', label: { en: 'Private message to the new member (optional)', fr: 'Message privé au nouveau membre (optionnel)' } },
    { key: 'goodbyeChannel', type: 'channel', label: { en: 'Goodbye channel', fr: "Salon d'au revoir" } },
    { key: 'goodbyeMessage', type: 'textarea', label: { en: 'Goodbye message', fr: "Message d'au revoir" } },
  ],
  events: {
    async guildMemberAdd({ cfg }, member) {
      if (member.user.bot) return;
      const vars = vars_(member);
      if (cfg.welcomeChannel) {
        const ch = member.guild.channels.cache.get(cfg.welcomeChannel);
        const body = fill(cfg.welcomeMessage, vars);
        if (ch?.isTextBased() && body) {
          const payload = cfg.useEmbed
            ? { embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(body).setThumbnail(member.user.displayAvatarURL())], allowedMentions: { users: [member.id] } }
            : { content: body, allowedMentions: { users: [member.id] } };
          await ch.send(payload);
        }
      }
      if (cfg.dmMessage) await member.send(fill(cfg.dmMessage, vars)).catch(() => {});
    },
    async guildMemberRemove({ cfg }, member) {
      if (member.user?.bot || !cfg.goodbyeChannel) return;
      const ch = member.guild.channels.cache.get(cfg.goodbyeChannel);
      const body = fill(cfg.goodbyeMessage, vars_(member));
      if (ch?.isTextBased() && body) await ch.send({ content: body });
    },
  },
};

const vars_ = (m) => ({ user: `<@${m.id}>`, username: m.user?.username ?? 'someone', server: m.guild.name, memberCount: String(m.guild.memberCount) });
