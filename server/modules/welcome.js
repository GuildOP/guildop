import { EmbedBuilder } from 'discord.js';
import { z } from 'zod';
import { fill } from '../i18n.js';
import { v2 } from '../v2.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const text = (max, def = '') => z.string().max(max).default(def);

export default {
  name: 'welcome',
  title: { en: 'Welcome & goodbye', fr: 'Bienvenue et au revoir' },
  description: { en: 'Greet new members and say goodbye when they leave.', fr: 'Accueille les nouveaux membres et dit au revoir quand ils partent.' },
  schema: z.object({
    welcomeChannel: snowflake.nullable().default(null),
    welcomeMessage: text(1500, 'Welcome {user} to **{server}**! You are member #{memberCount}.'),
    style: z.enum(['card', 'embed', 'text']).default('card'),
    color: z.string().regex(/^#[0-9a-f]{6}$/i).default('#5865f2'),
    image: text(500),
    showAvatar: z.boolean().default(true),
    pingRole: snowflake.nullable().default(null),
    deleteAfter: z.number().int().min(0).max(86400).default(0),
    rulesButton: text(500),
    dmMessage: text(1500),
    goodbyeChannel: snowflake.nullable().default(null),
    goodbyeMessage: text(1500, '**{username}** left the server.'),
  }),
  fields: [
    { key: 'welcomeChannel', type: 'channel', label: { en: 'Welcome channel', fr: 'Salon de bienvenue' } },
    { key: 'welcomeMessage', type: 'textarea', label: { en: 'Welcome message', fr: 'Message de bienvenue' }, help: { en: 'Variables: {user} {username} {server} {memberCount}', fr: 'Variables : {user} {username} {server} {memberCount}' } },
    { key: 'style', type: 'select', label: { en: 'Look of the welcome message', fr: 'Apparence du message de bienvenue' }, options: [{ value: 'card', label: { en: 'Card (Components V2)', fr: 'Carte (Components V2)' } }, { value: 'embed', label: { en: 'Classic embed', fr: 'Embed classique' } }, { value: 'text', label: { en: 'Plain text', fr: 'Texte simple' } }] },
    { key: 'color', type: 'color', label: { en: 'Card color', fr: 'Couleur de la carte' } },
    { key: 'image', type: 'text', label: { en: 'Banner image URL (optional)', fr: "URL d'une bannière (optionnel)" } },
    { key: 'showAvatar', type: 'bool', label: { en: "Show the member's avatar", fr: 'Afficher la photo du membre' } },
    { key: 'pingRole', type: 'role', label: { en: 'Role to ping with the welcome (optional)', fr: 'Rôle à mentionner avec la bienvenue (optionnel)' } },
    { key: 'rulesButton', type: 'text', label: { en: 'Link button URL, e.g. your rules (optional)', fr: "URL d'un bouton lien, ex. tes règles (optionnel)" } },
    { key: 'deleteAfter', type: 'number', label: { en: 'Delete the welcome after this many seconds (0 = keep)', fr: 'Supprimer la bienvenue après ce nombre de secondes (0 = garder)' } },
    { key: 'dmMessage', type: 'textarea', label: { en: 'Private message to the new member (optional)', fr: 'Message privé au nouveau membre (optionnel)' } },
    { key: 'goodbyeChannel', type: 'channel', label: { en: 'Goodbye channel', fr: "Salon d'au revoir" } },
    { key: 'goodbyeMessage', type: 'textarea', label: { en: 'Goodbye message', fr: "Message d'au revoir" } },
  ],
  actions: [{
    key: 'test',
    label: { en: 'Send a test welcome', fr: 'Envoyer une bienvenue de test' },
    help: { en: 'Save first. Posts the welcome message in the welcome channel using the bot as the new member.', fr: 'Enregistre d\'abord. Publie la bienvenue dans le salon de bienvenue avec le bot comme nouveau membre.' },
    async run({ cfg, guild }) {
      const ch = cfg.welcomeChannel && guild.channels.cache.get(cfg.welcomeChannel);
      if (!ch?.isTextBased()) throw Object.assign(new Error('Pick the welcome channel first.'), { code: 400 });
      await sendWelcome(ch, cfg, guild.members.me, fill(cfg.welcomeMessage, vars_(guild.members.me)));
      return { message: `#${ch.name}` };
    },
  }],
  events: {
    async guildMemberAdd({ cfg }, member) {
      if (member.user.bot) return;
      const vars = vars_(member);
      if (cfg.welcomeChannel) {
        const ch = member.guild.channels.cache.get(cfg.welcomeChannel);
        const body = fill(cfg.welcomeMessage, vars);
        if (ch?.isTextBased() && body) await sendWelcome(ch, cfg, member, body);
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

export async function sendWelcome(ch, cfg, member, body) {
  const users = [member.id];
  const roles = cfg.pingRole ? [cfg.pingRole] : [];
  let payload;
  if (cfg.style === 'card') {
    const avatar = member.displayAvatarURL({ size: 256 });
    const link = /^https:\/\//.test(cfg.rulesButton) ? v2.row(v2.button(cfg.rulesButton, 'Rules')) : null;
    payload = v2.msg(v2.card({ color: v2.hex(cfg.color), parts: [cfg.image ? v2.gallery(cfg.image) : null, cfg.showAvatar ? v2.section(body, v2.thumb(avatar)) : v2.text(body), link] }), { users, roles });
  } else if (cfg.style === 'embed') {
    const e = new EmbedBuilder().setColor(v2.hex(cfg.color)).setDescription(body);
    if (cfg.showAvatar) e.setThumbnail(member.displayAvatarURL());
    if (cfg.image) e.setImage(cfg.image);
    payload = { embeds: [e], allowedMentions: { users, roles } };
  } else payload = { content: body, allowedMentions: { users, roles } };
  if (cfg.pingRole && cfg.style !== 'text') await ch.send({ content: `<@&${cfg.pingRole}>`, allowedMentions: { roles } }).then((m) => setTimeout(() => m.delete().catch(() => {}), 3000)).catch(() => {});
  const sent = await ch.send(payload);
  if (cfg.deleteAfter) setTimeout(() => sent.delete().catch(() => {}), cfg.deleteAfter * 1000);
}

const vars_ = (m) => ({ user: `<@${m.id}>`, username: m.user?.username ?? 'someone', server: m.guild.name, memberCount: String(m.guild.memberCount) });
