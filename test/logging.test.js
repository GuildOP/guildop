// The Logging module: one channel per type, in the category the admin picks.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as w from './world.js';

const { AuditLogEvent } = await import('discord.js');
const { run } = await import('../server/db.js');
const { default: logging, CATEGORIES, auditEmbed, categoryOf, channelOf, setupLogChannels } = await import('../server/modules/logging.js');
const guild = w.build();
const KEYS = Object.keys(CATEGORIES);
const cfg = (more = {}) => logging.schema.parse(more);
const made = (from) => w.calls.slice(from).filter((c) => c.method === 'POST' && c.path === `/guilds/${w.G}/channels`).map((c) => c.body);
const bodies = (calls, channelId) => calls.filter((c) => c.path === `/channels/${channelId}/messages`).map((c) => c.body);
const entry = (action, more = {}) => ({ id: '1', action: AuditLogEvent[action], actionType: 'Update', createdTimestamp: Date.now(), executorId: w.ADMIN, targetId: w.USER, targetType: 'User', changes: [], ...more });

test('the channels go in the chosen category, only the chosen roles read them, one for each type ticked', async () => {
  const from = w.calls.length;
  const next = await setupLogChannels(guild, cfg({ messages: w.LOG }), { category: w.CATEGORY, staffRoles: [w.R_VIP], types: ['messages', 'joins', 'automod'] });
  const channels = made(from);
  assert.equal(channels.length, 2, 'the type that has a channel keeps it, the types not ticked get none');
  for (const c of channels) {
    assert.equal(c.parent_id, w.CATEGORY);
    const rule = (id) => c.permission_overwrites.find((o) => o.id === id);
    assert.ok(BigInt(rule(w.G).deny) & 1024n, 'hidden from everyone');
    assert.ok(BigInt(rule(w.R_VIP).allow) & 1024n);
    assert.equal(rule(w.R_ADMIN), undefined, 'a role that was not chosen');
  }
  assert.equal(next.messages, w.LOG);
  assert.ok(next.joins && next.automod && next.joins !== next.automod);
  assert.equal(next.voice, null);
});

test('without a choice: a new LOGS category and every type', async () => {
  const from = w.calls.length;
  const next = await setupLogChannels(guild, cfg());
  const [category, ...channels] = made(from);
  assert.equal(category.type, 4);
  assert.equal(channels.length, KEYS.length);
  assert.equal(new Set(KEYS.map((k) => next[k])).size, KEYS.length);
  assert.equal(made(w.calls.length).length, 0);
  const again = w.calls.length;
  await setupLogChannels(guild, next);
  assert.equal(made(again).length, 0, 'running it again creates nothing');
});

test('a category or a role that is gone is refused before anything is created', async () => {
  const from = w.calls.length;
  await assert.rejects(setupLogChannels(guild, cfg(), { category: w.TEXT }), /category/);
  await assert.rejects(setupLogChannels(guild, cfg(), { staffRoles: ['999999999999999999'] }), /role/);
  await assert.rejects(setupLogChannels(guild, cfg(), { staffRoles: [w.G] }), /role/);
  assert.equal(made(from).length, 0);
});

test('settings saved by 1.8 keep every log where it was', () => {
  const old = cfg({ messages: w.LOG, members: w.TEXT, moderation: w.LOG, channels: w.TEXT, server: w.LOG });
  for (const [type, where] of [['edits', w.LOG], ['joins', w.TEXT], ['automod', w.LOG], ['threads', w.TEXT], ['invites', w.LOG]]) assert.equal(channelOf(old, type), where, type);
  assert.equal(channelOf({ ...old, joins: w.LOG }, 'joins'), w.LOG);
});

test('every audit log action has a type', () => {
  for (const name of Object.keys(AuditLogEvent).filter((k) => Number.isNaN(Number(k)))) assert.ok(KEYS.includes(categoryOf(entry(name))), name);
  assert.equal(categoryOf(entry('InviteCreate')), 'invites');
  assert.equal(categoryOf(entry('ThreadCreate')), 'threads');
  assert.equal(categoryOf(entry('AutoModerationBlockMessage')), 'automod');
});

test('a changed role shows the names of the permissions', () => {
  const e = auditEmbed(entry('RoleUpdate', { targetType: 'Role', changes: [{ key: 'permissions', old: '2048', new: '4' }, { key: 'color', old: 0, new: 0x23a559 }] })).toJSON();
  const text = e.fields.find((f) => f.name === 'Changes').value;
  assert.match(text, /\+ Ban Members/);
  assert.match(text, /- Send Messages/);
  assert.match(text, /#23a559/);
});

test('a role that only moved is not logged', async () => {
  const c = cfg({ roles: w.LOG });
  const fire = async (changes) => { const from = w.calls.length; await logging.events.guildAuditLogEntryCreate({ cfg: c }, entry('RoleUpdate', { targetType: 'Role', targetId: w.R_VIP, changes }), guild); return bodies(w.calls.slice(from), w.LOG).length; };
  assert.equal(await fire([{ key: 'position', old: 1, new: 2 }]), 0);
  assert.equal(await fire([{ key: 'name', old: 'a', new: 'b' }]), 1);
});

test('a ban made with /ban names the moderator, not the bot', async () => {
  run('INSERT INTO mod_actions (guild_id, user_id, mod_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)', w.G, w.USER, w.ADMIN, 'ban', 'spam', Math.floor(Date.now() / 1000));
  const from = w.calls.length;
  await logging.events.guildAuditLogEntryCreate({ cfg: cfg({ moderation: w.LOG }) }, entry('MemberBanAdd', { executorId: w.BOT }), guild);
  const [body] = bodies(w.calls.slice(from), w.LOG);
  assert.equal(body.embeds[0].fields.find((f) => f.name === 'By').value, `<@${w.ADMIN}>`);
});

test('ignored roles are quiet', async () => {
  const m = { guild, channelId: w.TEXT, content: 'x', id: '1', author: { id: w.ADMIN, username: 'admin' }, member: guild.members.cache.get(w.ADMIN) };
  const count = async (ignoredRoles) => { const from = w.calls.length; await logging.events.messageDelete({ cfg: cfg({ messages: w.LOG, ignoredRoles }) }, m); return bodies(w.calls.slice(from), w.LOG).length; };
  assert.equal(await count([w.R_VIP]), 0);
  assert.equal(await count([]), 1);
});
