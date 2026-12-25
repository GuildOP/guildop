import { EmbedBuilder } from 'discord.js';
import { z } from 'zod';
import { fill, tr } from '../i18n.js';
import { v2 } from '../v2.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const text = (max, def = '') => z.string().max(max).default(() => tr(def));

// Ready-made texts: the panel gives them in the language of the site.
const HELLO = {
  friendly: { en: '## 👋 {username}!\nWelcome to **{server}**, {user}. You are member #{memberCount}: say hello, we do not bite.' },
  roleplay: { en: '## 🚗 A new arrival in town\n{user} just landed in **{server}**. Read the rules, then write your character.' },
  gaming: { en: '## 🎮 Player {memberCount} has joined\nWelcome to **{server}**, {user}. Pick your roles and find a team.' },
};

export default {
  name: 'welcome',
  title: { en: 'Welcome & goodbye' },
  description: { en: 'Greet new members and say goodbye when they leave.' },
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
    rulesLabel: text(80),
    dmMessage: text(1500),
    goodbyeChannel: snowflake.nullable().default(null),
    goodbyeMessage: text(1500, '**{username}** left the server.'),
  }),
  fields: [
    { key: 'welcomeChannel', type: 'channel', label: { en: 'Welcome channel' }, create: { name: { en: 'welcome' }, readOnly: true } },
    { key: 'welcomeMessage', type: 'textarea', label: { en: 'Welcome message' }, help: { en: 'Variables: {user} {username} {server} {memberCount}' },
      suggest: [{ en: 'Welcome {user} to **{server}**! You are member #{memberCount}.' }, HELLO.friendly, HELLO.roleplay, HELLO.gaming, { en: '## Welcome to {server}\n{user}, start with the rules, then introduce yourself. Questions? The staff is here to help.' }] },
    { key: 'style', type: 'select', label: { en: 'Look of the welcome message' }, options: [{ value: 'card', label: { en: 'Card (Components V2)' } }, { value: 'embed', label: { en: 'Classic embed' } }, { value: 'text', label: { en: 'Plain text' } }] },
    { key: 'color', type: 'color', label: { en: 'Card color' } },
    { key: 'image', type: 'text', label: { en: 'Banner image URL (optional)' } },
    { key: 'showAvatar', type: 'bool', label: { en: "Show the member's avatar" } },
    { key: 'pingRole', type: 'role', label: { en: 'Role to ping with the welcome (optional)' } },
    { key: 'rulesButton', type: 'text', label: { en: 'Link button URL, e.g. your rules (optional)' } },
    { key: 'rulesLabel', type: 'text', label: { en: 'Text of that button (empty = Rules)' } },
    { key: 'deleteAfter', type: 'number', unit: 's', label: { en: 'Delete the welcome after (0 = keep)' } },
    { key: 'dmMessage', type: 'textarea', label: { en: 'Private message to the new member (optional)' },
      suggest: [{ en: 'Hi {username}, welcome to **{server}**! Read the rules first, then come and say hello.' }, { en: 'Thanks for joining **{server}**, {username}. Need help? Write to the staff on the server.' }] },
    { key: 'goodbyeChannel', type: 'channel', label: { en: 'Goodbye channel' }, create: { name: { en: 'goodbye' }, readOnly: true } },
    { key: 'goodbyeMessage', type: 'textarea', label: { en: 'Goodbye message' },
      suggest: [{ en: '**{username}** left the server.' }, { en: '👋 See you, **{username}**. The door stays open.' }] },
  ],
  presets: [
    { key: 'friendly', label: { en: 'Friendly' }, config: { style: 'card', showAvatar: true, color: '#23a559', welcomeMessage: HELLO.friendly } },
    { key: 'roleplay', label: { en: 'Roleplay' }, config: { style: 'card', showAvatar: true, color: '#f97316', welcomeMessage: HELLO.roleplay } },
    { key: 'gaming', label: { en: 'Gaming' }, config: { style: 'card', showAvatar: true, color: '#8b5cf6', welcomeMessage: HELLO.gaming } },
    { key: 'simple', label: { en: 'Simple' }, config: { style: 'text', welcomeMessage: { en: 'Welcome {user} to **{server}**!' } } },
  ],
  previews: ({ cfg, member }) => [
    { label: { en: 'Welcome' }, payload: () => welcomeMessage(cfg, member, fill(cfg.welcomeMessage, vars_(member))) },
    cfg.goodbyeMessage && { label: { en: 'Goodbye' }, payload: { content: fill(cfg.goodbyeMessage, vars_(member)) } },
    cfg.dmMessage && { label: { en: 'Private message' }, payload: { content: fill(cfg.dmMessage, vars_(member)) } },
  ].filter(Boolean),
  actions: [{
    key: 'test',
    label: { en: 'Send a test welcome' },
    help: { en: 'Save first. Posts the welcome message in the welcome channel using the bot as the new member.' },
    async run({ cfg, guild }) {
      const ch = cfg.welcomeChannel && guild.channels.cache.get(cfg.welcomeChannel);
      if (!ch?.isTextBased()) throw Object.assign(new Error(tr('Pick the welcome channel first.')), { code: 400 });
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

// The message, without sending it: also used by the live preview of the panel.
export function welcomeMessage(cfg, member, body) {
  const users = [member.id];
  const roles = cfg.pingRole ? [cfg.pingRole] : [];
  if (cfg.style === 'card') {
    const avatar = member.displayAvatarURL({ size: 256 });
    const link = /^https:\/\//.test(cfg.rulesButton) ? v2.row(v2.button(cfg.rulesButton, cfg.rulesLabel || tr('Rules'))) : null;
    return v2.msg(v2.card({ color: v2.hex(cfg.color), parts: [cfg.image ? v2.gallery({ url: cfg.image, alt: member.guild.name }) : null, cfg.showAvatar ? v2.section(body, v2.thumb(avatar, tr('Avatar of {name}', { name: member.displayName }))) : v2.text(body), link] }), { users, roles });
  }
  if (cfg.style === 'embed') {
    const e = new EmbedBuilder().setColor(v2.hex(cfg.color)).setDescription(body);
    if (cfg.showAvatar) e.setThumbnail(member.displayAvatarURL());
    if (cfg.image) e.setImage(cfg.image);
    return { embeds: [e], allowedMentions: { users, roles } };
  }
  return { content: cfg.pingRole ? `${body}\n<@&${cfg.pingRole}>` : body, allowedMentions: { users, roles } };
}

export async function sendWelcome(ch, cfg, member, body) {
  const roles = cfg.pingRole ? [cfg.pingRole] : [];
  if (cfg.pingRole && cfg.style !== 'text') await ch.send({ content: `<@&${cfg.pingRole}>`, allowedMentions: { roles } }).then((m) => setTimeout(() => m.delete().catch(() => {}), 3000)).catch(() => {});
  const sent = await ch.send(welcomeMessage(cfg, member, body));
  if (cfg.deleteAfter) setTimeout(() => sent.delete().catch(() => {}), cfg.deleteAfter * 1000);
}

const vars_ = (m) => ({ user: `<@${m.id}>`, username: m.user?.username ?? 'someone', server: m.guild.name, memberCount: String(m.guild.memberCount) });
