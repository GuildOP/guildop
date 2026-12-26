// A pretend Discord for the tests: the real discord.js client and structures, with the network replaced by a
// recorder that refuses what Discord would refuse. No token is ever read.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const G = '222222222222222222', APP = '111111111111111111';
export const OWNER = '300000000000000001', ADMIN = '300000000000000002', USER = '300000000000000003', OTHER = '300000000000000004', BOT = APP;
export const TEXT = '400000000000000001', LOG = '400000000000000002', VOICE = '400000000000000003', CATEGORY = '400000000000000004', VOICE2 = '400000000000000005';
export const R_BOT = '500000000000000001', R_ADMIN = '500000000000000002', R_MEMBER = '500000000000000003', R_VIP = '500000000000000004';

Object.assign(process.env, {
  ...(process.env.TEST_PROD ? { NODE_ENV: 'production', PUBLIC_URL: 'https://guild.test' } : { NODE_ENV: 'development', PUBLIC_URL: 'http://localhost:3999' }), DEV_LOGIN: '1', DATA_DIR: mkdtempSync(join(tmpdir(), 'guildop-test-')), MESSAGE_CONTENT: '1', ANNOUNCE_INSTANCE: '0',
  DISCORD_TOKEN: '', DISCORD_CLIENT_SECRET: '', DISCORD_CLIENT_ID: APP, GUILD_ID: G, EXTRA_GUILD_IDS: '', ADMIN_USER_IDS: '', GITHUB_WEBHOOK_SECRET: 'testsecret', MODULES_SOURCE: process.env.MODULES_SOURCE ?? '',
});
export const { client, BOT_PERMISSIONS } = await import('../server/discord.js');

let serial = 900000000000000000n;
export const id = () => String(++serial);
export const calls = [];
export const messages = new Map();

// What Discord checks on a message, from its documentation.
export function checkMessage(b, where) {
  const fail = (why) => { throw new Error(`Discord would refuse this message (${where}): ${why}`); };
  const v2 = !!((b.flags ?? 0) & 32768);
  if (!v2 && !b.poll && !b.content && !b.embeds?.length && !b.components?.length && !b.attachments?.length) fail('empty');
  if (b.content?.length > 2000) fail('content too long');
  if (v2 && (b.content || b.embeds?.length)) fail('content or embeds in a V2 message');
  let count = 0, text = 0;
  const ids = new Set();
  const walk = (c, top) => {
    count++;
    if (!v2 && top && c.type !== 1) fail(`component ${c.type} without the V2 flag`);
    if (c.type === 1 && !(c.components?.length >= 1 && c.components.length <= 5)) fail(`row with ${c.components?.length} components`);
    if (c.type === 10) { if (!c.content?.trim()) fail('empty text'); text += c.content.length; }
    if (c.type === 2) {
      if (!c.label && !c.emoji) fail('button without label');
      if (c.label?.length > 80) fail('button label too long');
      if (c.style === 5 ? !c.url : !c.custom_id) fail('button without target');
    }
    if (c.type === 3 && !(c.options.length >= 1 && c.options.length <= 25)) fail(`menu with ${c.options.length} options`);
    if (c.custom_id) {
      if (c.custom_id.length > 100) fail('custom_id too long');
      if (ids.has(c.custom_id)) fail(`custom_id twice: ${c.custom_id}`);
      ids.add(c.custom_id);
    }
    if (c.type === 24) {
      if (!(c.items.length >= 1 && c.items.length <= 10)) fail(`${c.items.length} folds`);
      for (const it of c.items) { if (!it.label || !it.components?.length) fail('empty fold'); for (const x of it.components) walk(x); }
    }
    if (c.type === 25) { const all = c.groups.flatMap((g) => g.components); if (!(all.length >= 1 && all.length <= 8)) fail(`${all.length} menu items`); for (const x of all) walk(x); }
    if (c.type === 9 && !(c.accessory && c.components.length >= 1 && c.components.length <= 3)) fail('bad section');
    if (c.type === 12) for (const m of c.items) if (!/^(https?|attachment):\/\//.test(m.media.url)) fail(`bad image ${m.media.url}`);
    for (const x of c.components ?? []) walk(x);
    if (c.accessory) walk(c.accessory);
  };
  for (const c of b.components ?? []) walk(c, true);
  if (count > 40) fail(`${count} components`);
  if (text > 4000) fail(`${text} characters`);
}

// A question of a form, as Discord checks it.
function checkLabel(l) {
  const c = l.component;
  if (!(l.label?.length >= 1 && l.label.length <= 45)) throw new Error(`modal label: ${l.label}`);
  if (l.description?.length > 100) throw new Error(`modal description: ${l.description}`);
  if (c.type === 21 && !(c.options.length >= 2 && c.options.length <= 10)) throw new Error(`${c.options.length} radio options`);
  if (c.type === 22 && !(c.options.length >= 1 && c.options.length <= 10)) throw new Error(`${c.options.length} checkbox options`);
  if (c.type === 22 && c.required !== false && c.min_values === 0) throw new Error('required checkbox group with min_values 0');
  if (c.type === 23 && 'required' in c) throw new Error('a checkbox cannot be required');
  for (const o of c.options ?? []) if (!(o.label.length <= 100 && o.value.length <= 100)) throw new Error(`option too long: ${o.label}`);
  if (c.options && new Set(c.options.map((o) => o.value)).size !== c.options.length) throw new Error('two options with the same value');
}

const user = (uid, name) => ({ id: uid, username: name, global_name: name, discriminator: '0', avatar: null, bot: uid === BOT });
export const NAMES = { [OWNER]: 'owner', [ADMIN]: 'admin', [USER]: 'user', [OTHER]: 'other', [BOT]: 'guildop' };
export const member = (uid, roles = []) => ({ user: user(uid, NAMES[uid] ?? 'someone'), roles, joined_at: '2024-01-01T00:00:00Z', deaf: false, mute: false, flags: 0, permissions: '0' });

const messageOf = (channelId, b) => ({ id: id(), channel_id: channelId, guild_id: G, author: user(BOT, 'guildop'), content: b.content ?? '', embeds: [], attachments: [], components: b.components ?? [], flags: b.flags ?? 0, timestamp: new Date().toISOString(), edited_timestamp: null, mentions: [], mention_roles: [], pinned: false, type: 0, tts: false, mention_everyone: false });

export const rules = []; // AutoMod rules of the server
async function reply(method, path, options = {}) {
  const b = options.body ?? {};
  calls.push({ method, path, body: b, reason: options.reason });
  let m;
  if ((m = /^\/channels\/(\d+)\/messages$/.exec(path))) {
    if (method === 'GET') return [];
    checkMessage(b, path);
    const msg = messageOf(m[1], b);
    messages.set(msg.id, msg);
    return msg;
  }
  if ((m = /^\/channels\/(\d+)\/messages\/(\d+)$/.exec(path)) && method === 'PATCH') { checkMessage(b, path); return { ...messageOf(m[1], b), id: m[2] }; }
  if (/^\/interactions\/.*\/callback$/.test(path)) {
    if (b.type === 4 || b.type === 7) checkMessage(b.data, 'reply');
    if (b.type === 9) {
      if (!(b.data.components.length >= 1 && b.data.components.length <= 5)) throw new Error('modal without questions');
      if (!b.data.title || b.data.title.length > 45) throw new Error('modal title');
      for (const r of b.data.components) if (r.type === 18) checkLabel(r);
      for (const r of b.data.components) for (const c of [r.component ?? r.components[0]]) if (r.type === 1 && !(c.label?.length >= 1 && c.label.length <= 45)) throw new Error(`modal label: ${c.label}`);
    }
    return {};
  }
  if ((m = /^\/webhooks\/\d+\/[^/]+(\/messages\/.+)?$/.exec(path))) { if (b.components || b.content) checkMessage(b, 'follow-up'); return messageOf(TEXT, b); }
  if (path === `/guilds/${G}/channels` && method === 'POST') { if (!b.name || b.name.length > 100) throw new Error(`channel name: ${b.name}`); return { id: id(), guild_id: G, position: 9, ...b, permission_overwrites: b.permission_overwrites ?? [] }; }
  if (path === `/guilds/${G}/roles` && method === 'POST') return { id: id(), color: 0, colors: { primary_color: 0 }, hoist: false, position: 1, permissions: '0', managed: false, mentionable: false, ...JSON.parse(JSON.stringify(b)) };
  if (path === `/guilds/${G}/invites`) return [];
  if (path === '/users/@me/channels') return { id: id(), type: 1, recipients: [user(USER, 'user')] };
  if ((m = /^\/guilds\/\d+\/members\/(\d+)$/.exec(path)) && method === 'PATCH' && b.channel_id) voice(m[1], b.channel_id);
  if ((m = /^\/guilds\/\d+\/members\/(\d+)$/.exec(path)) && method !== 'DELETE') return member(m[1], b.roles ?? client.guilds.cache.get(G).members.cache.get(m[1])?.roles.cache.filter((r) => r.id !== G).map((r) => r.id) ?? []);
  if (/^\/users\/\d+$/.test(path)) return user(path.split('/')[2], 'someone');
  if (/^\/guilds\/\d+\/scheduled-events$/.test(path)) return method === 'GET' ? [] : { id: id(), guild_id: G, creator_id: BOT, status: 1, entity_id: null, entity_metadata: null, channel_id: null, ...b };
  if (/^\/guilds\/\d+\/auto-moderation\/rules$/.test(path)) return method === 'GET' ? rules : (rules.push({ id: id(), guild_id: G, creator_id: BOT, ...b, trigger_metadata: b.trigger_metadata ?? {} }), rules.at(-1));
  if (/^\/guilds\/\d+\/auto-moderation\/rules\/\d+$/.test(path)) { const r = rules.find((x) => x.id === path.split('/').pop()); return method === 'DELETE' ? (rules.splice(rules.indexOf(r), 1), {}) : Object.assign(r, JSON.parse(JSON.stringify(b))); }
  if (/^\/channels\/\d+\/webhooks$/.test(path)) return method === 'GET' ? [] : { id: id(), type: 1, token: 'hook', channel_id: path.split('/')[2], guild_id: G, name: b.name, user: user(BOT, 'guildop') };
  if (/^\/guilds\/\d+\/bans\/\d+$/.test(path) && method === 'GET') return { user: user(path.split('/')[4], 'banned'), reason: 'test' };
  if (/^\/channels\/\d+\/threads$/.test(path)) return { id: id(), guild_id: G, parent_id: path.split('/')[2], owner_id: BOT, name: b.name, type: b.type, message_count: 0, member_count: 1, thread_metadata: { archived: false, locked: false, auto_archive_duration: 10080, archive_timestamp: new Date().toISOString() } };
  if (/^\/channels\/\d+$/.test(path)) return { ...client.channels.cache.get(path.split('/')[2])?.toJSON(), id: path.split('/')[2], type: client.channels.cache.get(path.split('/')[2])?.type ?? 0, guild_id: G, ...b };
  return method === 'GET' ? [] : {};
}
const realCdn = client.rest.cdn;
client.rest = Object.fromEntries(['get', 'post', 'patch', 'put', 'delete'].map((k) => [k, (path, o) => reply(k.toUpperCase(), path.split('?')[0], o)]));
Object.assign(client.rest, { setToken() { return this; }, on() {}, cdn: realCdn });

const channel = (cid, name, type, extra = {}) => ({ id: cid, name, type, guild_id: G, position: 1, permission_overwrites: [], parent_id: null, ...extra });
const role = (rid, name, position, permissions) => ({ id: rid, name, color: 0, colors: { primary_color: 0, secondary_color: null, tertiary_color: null }, hoist: false, position, permissions: String(permissions), managed: rid === R_BOT, mentionable: false, flags: 0 });

export function build() {
  const { ClientUser } = discord;
  client.user = new ClientUser(client, user(BOT, 'guildop'));
  client.application = { id: APP };
  const guild = client.guilds._add({
    id: G, name: 'Test Guild', icon: null, owner_id: OWNER, member_count: 5, features: [], emojis: [{ id: '900000000000000001', name: 'party', animated: true, available: true, roles: [], managed: false, require_colons: true }], stickers: [], preferred_locale: 'en-US', premium_subscription_count: 2, premium_tier: 0,
    roles: [role(G, '@everyone', 0, 1024n | 2048n | 65536n), role(R_BOT, 'GuildOP', 10, BOT_PERMISSIONS), role(R_ADMIN, 'Admin', 8, 8n), role(R_MEMBER, 'Member', 2, 0n), role(R_VIP, 'VIP', 3, 0n)],
    channels: [channel(CATEGORY, 'Stuff', 4), channel(TEXT, 'general', 0, { parent_id: CATEGORY }), channel(LOG, 'logs', 0), channel(VOICE, 'Lounge', 2, { parent_id: CATEGORY, bitrate: 64000, user_limit: 0 }), channel(VOICE2, 'Lounge 2', 2, { bitrate: 64000, user_limit: 0 })],
    members: [member(OWNER), member(ADMIN, [R_ADMIN, R_VIP]), member(USER, [R_MEMBER]), member(OTHER, [R_MEMBER]), member(BOT, [R_BOT])],
    voice_states: [], presences: [], threads: [], stage_instances: [], guild_scheduled_events: [],
  });
  return guild;
}
const discord = await import('discord.js');

const interaction = (uid, more) => ({
  id: id(), application_id: APP, token: `token-${id()}`, version: 1, guild_id: G, channel_id: TEXT, channel: channel(TEXT, 'general', 0), locale: 'en-US', guild_locale: 'en-US', entitlements: [], authorizing_integration_owners: { 0: G }, context: 0, attachment_size_limit: 1e7,
  member: { ...member(uid, client.guilds.cache.get(G).members.cache.get(uid)?.roles.cache.filter((r) => r.id !== G).map((r) => r.id)), permissions: String(uid === ADMIN || uid === OWNER ? 8n | 2199023255551n : 3072n) }, app_permissions: String(BOT_PERMISSIONS), ...more,
});
const TARGET = '600000000000000001';
const settle = async () => { for (let n = 0; n < 12; n++) await new Promise((r) => setImmediate(r)); };
export async function fire(payload) {
  const from = calls.length;
  client.actions.InteractionCreate.handle(payload);
  await settle();
  return calls.slice(from);
}

const resolved = (uid) => ({ users: { [uid]: user(uid, NAMES[uid]) }, members: { [uid]: member(uid, client.guilds.cache.get(G).members.cache.get(uid)?.roles.cache.filter((r) => r.id !== G).map((r) => r.id) ?? [R_MEMBER]) }, roles: { [R_VIP]: role(R_VIP, 'VIP', 3, 0n) }, channels: { [TEXT]: channel(TEXT, 'general', 0) } });
// Runs a slash command, with a plausible value for every option it has.
export const command = (json, sub, uid = ADMIN) => {
  const value = (o) => ({ 3: o.choices?.[0].value ?? 'test', 4: o.min_value ?? 1, 5: true, 6: USER, 7: TEXT, 8: R_VIP, 10: o.min_value ?? 1 })[o.type];
  const fillIn = (options = []) => options.filter((o) => o.type > 2).map((o) => ({ name: o.name, type: o.type, value: value(o) }));
  const options = sub ? [{ name: sub.name, type: 1, options: fillIn(sub.options) }] : fillIn(json.options);
  const type = json.type ?? 1;
  return fire(interaction(uid, { type: 2, data: { id: id(), name: json.name, type, resolved: { ...resolved(USER), ...(type === 3 ? { messages: { [TARGET]: { ...messageOf(TEXT, { content: 'x' }), id: TARGET } } } : {}) }, ...(type === 1 ? { options } : { target_id: type === 3 ? TARGET : USER }) } }));
};
// A slash command with exactly these options.
export const rawCommand = ({ locale, ...data }, uid) => fire(interaction(uid, { ...(locale ? { locale } : {}), type: 2, data: { id: id(), resolved: Object.assign(resolved(data.options?.find((o) => o.type === 6)?.value ?? USER)), ...data } }));
const at = (cid) => { const c = cid && client.channels.cache.get(cid); return c ? { channel_id: cid, channel: channel(cid, c.name, c.type) } : {}; };
export const press = (message, component, uid = ADMIN, values) => fire(interaction(uid, {
  type: 3, ...at(message.channel_id), message: { ...messageOf(TEXT, {}), ...message }, data: { custom_id: component.custom_id, component_type: component.type, ...(component.type === 2 ? {} : { values: values ?? component.default_values?.map((v) => v.id) ?? (component.type === 3 ? [component.options[0].value] : component.type === 6 ? [R_VIP] : component.type === 5 ? [USER] : [TEXT]), resolved: resolved(USER) }) },
}));
const answer = (c, text) => (c.type === 4 ? { value: c.testValue ?? text } : c.type === 21 ? { value: c.testValue ?? c.options[0].value } : c.type === 23 ? { value: true } : c.type === 28 ? { value: 0x123456 } : c.type === 19 ? { values: [] } : { values: c.testValue ?? [c.options?.[0]?.value ?? USER] });
export const submit = (modal, uid = ADMIN, text = '1') => fire(interaction(uid, {
  type: 5, message: messageOf(TEXT, { content: 'x' }), data: { custom_id: modal.custom_id, components: modal.components.map((r) => (r.component ? { type: 18, id: 1, component: { type: r.component.type, id: 2, custom_id: r.component.custom_id, ...answer(r.component, text) } } : { type: 1, id: 1, components: r.components.map((c) => ({ type: c.type, id: 2, custom_id: c.custom_id, value: c.testValue ?? text })) })) },
}));

export const say = async (content, uid = USER, channelId = TEXT, mentions = []) => {
  const from = calls.length;
  client.actions.MessageCreate.handle({ ...messageOf(channelId, { content }), mentions: mentions.map((m) => user(m, NAMES[m])), author: user(uid, NAMES[uid]), member: member(uid, client.guilds.cache.get(G).members.cache.get(uid).roles.cache.filter((r) => r.id !== G).map((r) => r.id)) });
  await settle();
  return calls.slice(from);
};
export const emit = async (event, ...args) => { const from = calls.length; client.emit(event, ...args); await settle(); return calls.slice(from); };
export const voice = async (uid, channelId) => { const from = calls.length; client.actions.VoiceStateUpdate.handle({ guild_id: G, user_id: uid, channel_id: channelId, session_id: 's', deaf: false, mute: false, self_deaf: false, self_mute: false, self_video: false, suppress: false, member: member(uid) }); await settle(); return calls.slice(from); };
export { settle, messageOf, user, discord as discordJs };
