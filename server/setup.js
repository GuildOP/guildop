import { ChannelType, PermissionFlagsBits as P } from 'discord.js';
import { client } from './discord.js';
import { tr } from './i18n.js';

// Channels and roles made from the panel, with the "Create" button beside a field. Running it twice is safe: what is
// already there and looks the same is used again.

const TYPES = { text: ChannelType.GuildText, voice: ChannelType.GuildVoice, category: ChannelType.GuildCategory };
const refuse = (message) => { throw Object.assign(new Error(message), { statusCode: 400 }); };
const same = (a, b) => a.toLowerCase().replace(/\s+/g, '-') === b.toLowerCase().replace(/\s+/g, '-');

const seesAll = (guild, ch) => !!ch.permissionsFor(guild.roles.everyone)?.has(P.ViewChannel);
const BOT = [P.ViewChannel, P.SendMessages, P.EmbedLinks, P.ReadMessageHistory];

// Only the staff (roles that can moderate or manage the server) and the bot. `write: false`: the staff reads.
export function staffOnly(guild, { write = true } = {}) {
  const staff = guild.roles.cache.filter((r) => r.id !== guild.id && !r.managed && r.permissions.any(P.ManageGuild | P.ModerateMembers | P.Administrator, false));
  return [
    { id: guild.id, deny: [P.ViewChannel] },
    { id: client.user.id, allow: BOT },
    ...staff.map((r) => ({ id: r.id, allow: [P.ViewChannel, P.ReadMessageHistory, ...(write ? [P.SendMessages] : [])], ...(write ? {} : { deny: [P.SendMessages] }) })),
  ];
}

// The rules of the category, plus "only the bot and the staff write".
function overwrites(guild, parent, { private: hidden, readOnly }) {
  if (hidden) return staffOnly(guild);
  const rules = new Map((parent ? [...parent.permissionOverwrites.cache.values()] : []).map((o) => [o.id, { id: o.id, type: o.type, allow: o.allow.bitfield, deny: o.deny.bitfield }]));
  if (readOnly) {
    const everyone = rules.get(guild.id) ?? { id: guild.id, type: 0, allow: 0n, deny: 0n };
    rules.set(guild.id, { ...everyone, allow: everyone.allow & ~P.SendMessages, deny: everyone.deny | P.SendMessages });
    rules.set(client.user.id, { id: client.user.id, type: 1, allow: BOT.reduce((a, b) => a | b), deny: 0n });
  }
  return [...rules.values()];
}

export async function createChannel(guild, d, by) {
  const me = guild.members.me ?? (await guild.members.fetchMe());
  if (!me.permissions.has(P.ManageChannels)) refuse(tr('The bot needs the Manage Channels permission.'));
  const parent = d.parentId ? guild.channels.cache.get(d.parentId) : null;
  if (d.parentId && parent?.type !== ChannelType.GuildCategory) refuse(tr('This category does not exist anymore.'));
  // A public channel never stands in for a private one: what goes there is not for everyone.
  const old = guild.channels.cache.find((c) => c.type === TYPES[d.type] && same(c.name, d.name) && (!d.parentId || c.parentId === d.parentId) && seesAll(guild, c) !== d.private);
  if (old) return old;
  return guild.channels.create({ name: d.name, type: TYPES[d.type], parent: parent?.id, permissionOverwrites: overwrites(guild, parent, d), reason: `GuildOP dashboard, ${by}` });
}

export async function createRole(guild, d, by) {
  const me = guild.members.me ?? (await guild.members.fetchMe());
  if (!me.permissions.has(P.ManageRoles)) refuse(tr('The bot needs the Manage Roles permission.'));
  // A role that can do more than @everyone is never picked by its name alone.
  const old = guild.roles.cache.find((r) => r.id !== guild.id && !r.managed && same(r.name, d.name) && r.position < me.roles.highest.position && guild.roles.everyone.permissions.has(r.permissions));
  return old ?? guild.roles.create({ name: d.name, permissions: [], reason: `GuildOP dashboard, ${by}` });
}
