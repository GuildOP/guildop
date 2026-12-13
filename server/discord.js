import { Client, GatewayIntentBits, Partials, PermissionFlagsBits, REST } from 'discord.js';
import { config } from './config.js';

export const client = new Client({
  // GuildMembers is a privileged intent: enable it in the Developer Portal (Bot > Privileged Gateway Intents).
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildModeration, ...(config.MESSAGE_CONTENT ? [GatewayIntentBits.MessageContent] : [])],
  partials: [Partials.GuildMember, Partials.Message, Partials.Channel, Partials.Reaction],
  allowedMentions: { parse: [] },
});
export const rest = new REST({ version: '10' }).setToken(config.DISCORD_TOKEN || 'missing');

export const botReady = () => client.isReady();
export const isConfiguredGuild = (id) => config.guilds.includes(id);

export async function getMember(guildId, userId) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) return null;
  try {
    return await guild.members.fetch(userId);
  } catch {
    return null;
  }
}

export const isAdminMember = (member) =>
  !!member &&
  (config.ADMIN_USER_IDS.includes(member.id) ||
    member.permissions.has(PermissionFlagsBits.Administrator) ||
    member.permissions.has(PermissionFlagsBits.ManageGuild));

export function guildSummary(guildId) {
  const g = client.guilds.cache.get(guildId);
  if (!g) return { id: guildId, name: null, icon: null, banner: null, memberCount: 0, online: false };
  return {
    id: g.id,
    name: g.name,
    icon: g.iconURL({ size: 256, extension: 'png' }),
    banner: g.bannerURL({ size: 1024, extension: 'png' }),
    memberCount: g.memberCount,
    online: true,
  };
}

// Text-ish channels and assignable roles, for the admin pickers.
export function guildMeta(guildId) {
  const g = client.guilds.cache.get(guildId);
  if (!g) return { channels: [], categories: [], roles: [] };
  const me = g.members.me;
  const channels = g.channels.cache
    .filter((c) => c.isTextBased() && !c.isThread() && !c.isVoiceBased())
    .map((c) => ({ id: c.id, name: c.name, position: c.rawPosition, public: !!c.permissionsFor(g.roles.everyone)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory]) }))
    .sort((a, b) => a.position - b.position);
  const roles = g.roles.cache
    .filter((r) => r.id !== g.id && !r.managed)
    .map((r) => ({ id: r.id, name: r.name, color: r.hexColor, position: r.position, assignable: !!me && r.position < me.roles.highest.position }))
    .sort((a, b) => b.position - a.position);
  const categories = g.channels.cache.filter((c) => c.type === 4).map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name));
  return { channels: [...channels], categories: [...categories], roles: [...roles] };
}

export async function startBot(onReady) {
  if (!config.DISCORD_TOKEN) {
    console.warn('DISCORD_TOKEN is empty: the website runs, the bot does not.');
    return;
  }
  const onClientReady = async () => {
    console.log(`Bot online as ${client.user.tag}`);
    for (const id of config.guilds) {
      const g = client.guilds.cache.get(id);
      if (!g) console.warn(`The bot is not in guild ${id}. Invite it first (see README).`);
      else await g.members.fetch().catch((e) => console.warn(`Member list of ${g.name}: ${e.message}`));
    }
    await onReady?.();
  };
  client.once('clientReady', onClientReady);
  await client.login(config.DISCORD_TOKEN);
}
