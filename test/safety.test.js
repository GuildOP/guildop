// Tickets, verification, anti-raid and appeals: setups, raids, votes and conversations kept for the site.
// Needs the guildop-modules repository next to this one.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from './world.js';

const SOURCE = resolve(process.env.MODULES_REPO ?? join(import.meta.dirname, '../../guildop-modules'));
const NAMES = ['tickets', 'verification', 'antiraid', 'appeals'];
const there = NAMES.every((n) => existsSync(join(SOURCE, n, 'index.js')));
const it = (name, fn) => test(name, { skip: !there && 'guildop-modules is not next to this repository' }, fn);
const { MODULES_DIR, loadErrors, loadInstalledModules } = await import('../server/installed.js');
const { attachModules, findModule, getModule, runAction, saveModule } = await import('../server/modules/index.js');
const { all, get, run } = await import('../server/db.js');
const { G, TEXT, LOG, CATEGORY, USER, OTHER, ADMIN, OWNER, R_ADMIN, R_VIP, R_MEMBER } = W;
const { PermissionFlagsBits: P } = W.discordJs;
const guild = W.build();
if (there) {
  mkdirSync(MODULES_DIR, { recursive: true });
  for (const n of NAMES) cpSync(join(SOURCE, n), join(MODULES_DIR, n), { recursive: true });
  await loadInstalledModules();
  attachModules();
}
const mod = findModule;
const cfgOf = (n) => getModule(G, mod(n)).config;
const set = (n, cfg = {}, on = true) => saveModule(G, mod(n), on, cfg);
const off = () => { for (const n of NAMES) set(n, {}, false); };
const since = async (fn) => { const from = W.calls.length; const result = await fn(); await W.settle(); return Object.assign(W.calls.slice(from), { result }); };
const job = (n, k = 0) => since(() => mod(n).jobs[k].run({ cfg: cfgOf(n), guildId: G }));
const made = (sent) => sent.filter((c) => c.method === 'POST' && c.path === `/guilds/${G}/channels`).map((c) => c.body);
const said = (sent) => JSON.stringify(sent.map((c) => c.body));
const joiner = (uid, extra = {}) => { const m = guild.members._add({ ...W.member(uid, []), user: { ...W.user(uid, 'someone'), ...extra } }); return m; };
const young = (n) => String(((BigInt(Date.now()) - 1420070400000n) << 22n) + BigInt(n));
const button = (custom_id) => ({ type: 2, custom_id });
// The pretend Discord does not send channel changes back: this keeps the rules on the channel.
const keepRules = (t) => {
  const { put } = W.client.rest;
  t.after(() => { W.client.rest.put = put; });
  W.client.rest.put = async (path, o) => {
    const m = /^\/channels\/(\d+)\/permissions\/(\d+)$/.exec(path);
    if (m) guild.channels.cache.get(m[1])?.permissionOverwrites.cache.set(m[2], { id: m[2], type: o.body.type, allow: new W.discordJs.PermissionsBitField(BigInt(o.body.allow)), deny: new W.discordJs.PermissionsBitField(BigInt(o.body.deny)) });
    return put(path, o);
  };
};

it('the four modules load', () => assert.deepEqual(loadErrors, []));

it('verification setup: newcomers see one channel, members keep everything', async (t) => {
  off(); keepRules(t);
  const setup = () => since(() => runAction(G, mod('verification'), 'setup', { log: true }, ADMIN));
  const sent = await setup();
  const cfg = cfgOf('verification');
  assert.ok(getModule(G, mod('verification')).enabled, 'it is on');
  assert.ok(cfg.verifiedRoles.length === 1 && cfg.joinRole && cfg.logChannel);
  const room = made(sent).find((c) => /verif/.test(c.name) && !c.parent_id);
  assert.ok(BigInt(room.permission_overwrites.find((o) => o.id === cfg.joinRole).allow) & P.ViewChannel, 'newcomers see it');
  assert.ok(BigInt(room.permission_overwrites.find((o) => o.id === G).deny) & P.ViewChannel, 'members do not need it');
  const log = made(sent).find((c) => c.parent_id);
  assert.ok(BigInt(log.permission_overwrites.find((o) => o.id === G).deny) & P.ViewChannel, 'the log is private');
  for (const id of [TEXT, LOG, CATEGORY]) assert.ok(guild.channels.cache.get(id).permissionOverwrites.cache.get(cfg.joinRole).deny.has(P.ViewChannel), id);
  assert.ok(!sent.some((c) => /permissions/.test(c.path) && c.path.endsWith(G)), 'nothing changes for everyone');
  assert.ok(!sent.some((c) => /members/.test(c.path)), 'no member gets or loses a role');
  assert.equal(made(await setup()).length, 0, 'a second time makes nothing');
});

it('a newcomer gets the role, and loses it when verified', async () => {
  off(); set('verification', { verifiedRoles: [R_VIP], joinRole: R_MEMBER });
  const sent = await W.emit('guildMemberAdd', joiner('300000000000000021'));
  assert.ok(sent.some((c) => c.method === 'PUT' && c.path.endsWith(`/300000000000000021/roles/${R_MEMBER}`)));
  joiner(USER); guild.members._add(W.member(USER, [R_MEMBER]));
  const done = await W.press({ channel_id: TEXT }, button('verification:go'), USER);
  const patches = done.filter((c) => /members/.test(c.path));
  assert.ok(patches.some((c) => c.body.roles?.includes(R_VIP)) && !patches.at(-1).body.roles.includes(R_MEMBER));
});

it('the typed code: the wrong one is refused, the right one works', async () => {
  off(); set('verification', { mode: 'code', verifiedRoles: [R_VIP] });
  guild.members._add(W.member(USER, []));
  const ask = async () => /# ([A-Z0-9 ]+)/.exec(said(await W.press({ channel_id: TEXT }, button('verification:go'), USER)))[1];
  const form = async () => (await W.press({ channel_id: TEXT }, button('verification:type'), USER)).find((c) => c.body.type === 9).body.data;
  const verified = (sent) => sent.some((c) => /members/.test(c.path));
  await ask();
  assert.ok(!verified(await W.submit(await form(), USER, 'nope')));
  const code = await ask();
  assert.ok(verified(await W.submit(await form(), USER, code.toLowerCase())), 'spaces and small letters are fine');
});

it('a raid: one message, then everyone who came is banned with one press', async () => {
  off(); set('antiraid', { alertChannel: LOG, joinCount: 3, raidAction: 'none', pauseInvites: false });
  const ids = ['31', '32', '33', '34'].map((n) => `3000000000000000${n}`);
  const from = W.calls.length;
  for (const id of ids) await W.emit('guildMemberAdd', joiner(id));
  const alerts = W.calls.slice(from).filter((c) => c.method === 'POST' && c.path === `/channels/${LOG}/messages`);
  assert.equal(alerts.length, 1);
  assert.match(said(alerts), /antiraid:ban/);
  assert.ok(!(await W.press({ channel_id: LOG }, button('antiraid:ban'), OTHER)).some((c) => /bulk-ban/.test(c.path)), 'not for members');
  const bans = (await W.press({ channel_id: LOG }, button('antiraid:ban'))).filter((c) => /bulk-ban/.test(c.path));
  assert.equal(bans.length, 1);
  assert.deepEqual(bans[0].body.user_ids.toSorted(), ids);
  assert.match(said(await W.press({ channel_id: LOG }, button('antiraid:end'))), /Raid over/);
});

it('suspicious accounts are found, ordinary ones are left alone', async () => {
  off(); set('antiraid', { alertChannel: LOG, scoreLimit: 50, scoreAction: 'kick' });
  const kicked = (sent) => sent.some((c) => c.method === 'DELETE' && /members/.test(c.path));
  assert.ok(kicked(await W.emit('guildMemberAdd', joiner(young(1)))));
  assert.ok(!kicked(await W.emit('guildMemberAdd', joiner('300000000000000041', { avatar: 'abc' }))));
  set('antiraid', { alertChannel: LOG });
  assert.ok(!kicked(await W.emit('guildMemberAdd', joiner(young(2)))), 'off unless asked');
});

it('a lock closes the server but the alert channel, and gives back the same rules', async (t) => {
  off(); set('antiraid', { alertChannel: LOG, mentionCount: 0, lockCount: 4 });
  keepRules(t);
  const text = guild.channels.cache.get(TEXT), rule = () => text.permissionOverwrites.cache.get(G);
  await text.permissionOverwrites.edit(G, { AddReactions: false, SendMessages: true });
  await W.say('hey', USER, TEXT, [OTHER, OWNER]);
  assert.ok(!rule().deny.has(P.SendMessages), 'two mentions are fine');
  await W.say('hey', OTHER, TEXT, [USER, OWNER]);
  assert.ok(rule().deny.has(P.SendMessages), 'four are not');
  assert.ok(!guild.channels.cache.get(LOG).permissionOverwrites.cache.get(G)?.deny.has(P.SendMessages));
  await W.press({ channel_id: LOG }, button('antiraid:unlock'), OTHER);
  assert.ok(rule().deny.has(P.SendMessages), 'a member cannot open it');
  await W.press({ channel_id: LOG }, button('antiraid:unlock'));
  assert.ok(rule().allow.has(P.SendMessages) && rule().deny.has(P.AddReactions));
  assert.equal(all('SELECT * FROM antiraid_locks').length, 0);
});

// ---- Appeals ----------------------------------------------------------------------
const TALL = 'I am sorry, I will read the rules this time.';
const newAppeal = (more = {}) => Number(run("INSERT INTO appeals (guild_id, user_id, text, created_at, channel_id, message_id, decide_at) VALUES (?, ?, 'x', 1, ?, '1', ?)", G, more.user ?? USER, LOG, more.decide_at ?? null).lastInsertRowid);
const statusOf = (id) => get('SELECT status FROM appeals WHERE id = ?', id).status;
const lifted = (sent) => sent.some((c) => c.method === 'DELETE' && /bans/.test(c.path));

it('a timed vote waits for the end, and a tie keeps the ban', async () => {
  off(); set('appeals', { staffChannel: LOG, votesNeeded: 1, voteHours: 24, voterRoles: [R_ADMIN] });
  guild.members._add(W.member(ADMIN, [R_ADMIN, R_VIP]));
  const yes = newAppeal({ decide_at: 9e9 }), tie = newAppeal({ decide_at: 5 }), later = newAppeal({ decide_at: 9e9 });
  await W.press({ channel_id: LOG }, button(`appeals:vote:${yes}:yes`));
  assert.equal(statusOf(yes), 'open', 'one vote does not close it');
  run('UPDATE appeals SET decide_at = 5 WHERE id = ?', yes);
  assert.ok(lifted(await job('appeals')));
  assert.deepEqual([yes, tie, later].map(statusOf), ['accepted', 'denied', 'open']);
});

it('without a time limit the count decides, as before', async () => {
  off(); set('appeals', { staffChannel: LOG, votesNeeded: 1, voterRoles: [R_ADMIN] });
  const a = newAppeal();
  assert.ok(lifted(await W.press({ channel_id: LOG }, button(`appeals:vote:${a}:yes`))));
  assert.equal(statusOf(a), 'accepted');
});

it('the same button takes the vote back, and only people who can ban vote when no role is chosen', async () => {
  off(); set('appeals', { staffChannel: LOG, votesNeeded: 5 });
  const a = newAppeal(), count = () => get('SELECT COUNT(*) AS n FROM appeal_votes WHERE appeal_id = ?', a).n;
  await W.press({ channel_id: LOG }, button(`appeals:vote:${a}:no`), OTHER);
  assert.equal(count(), 0);
  await W.press({ channel_id: LOG }, button(`appeals:vote:${a}:no`));
  assert.equal(count(), 1);
  await W.press({ channel_id: LOG }, button(`appeals:vote:${a}:no`));
  assert.equal(count(), 0);
  await W.press({ channel_id: LOG }, button(`appeals:mistake:${a}`), OTHER);
  assert.equal(statusOf(a), 'open');
  assert.ok(lifted(await W.press({ channel_id: LOG }, button(`appeals:mistake:${a}`))));
  assert.equal(statusOf(a), 'mistake');
});

it('/ban offers the appeal before the ban, and the answer comes from the private message', async () => {
  off(); run('DELETE FROM appeals');
  set('moderation', { dmUser: false });
  guild.members._add(W.member(USER, [R_MEMBER]));
  const ban = () => W.rawCommand({ name: 'ban', type: 1, options: [{ name: 'user', type: 6, value: USER }] }, OWNER);
  const isDm = (c) => c.method === 'POST' && /messages$/.test(c.path) && /appeals:dm:/.test(JSON.stringify(c.body));
  set('appeals', { staffChannel: LOG });
  assert.ok(!(await ban()).some(isDm), 'off unless asked');
  guild.members._add(W.member(USER, [R_MEMBER]));
  set('appeals', { staffChannel: LOG, invite: true, waitDays: 0 });
  const sent = await ban();
  const dm = sent.findIndex(isDm), banned = sent.findIndex((c) => c.method === 'PUT' && /bans/.test(c.path));
  assert.ok(dm >= 0 && banned > dm, 'written to while the bot still can');
  const { fire } = W;
  const user = W.user(USER, 'user');
  const base = () => ({ id: W.id(), application_id: W.APP, token: 't', version: 1, channel_id: '700000000000000001', channel: { id: '700000000000000001', type: 1 }, user, locale: 'en-US', entitlements: [], authorizing_integration_owners: { 0: '0' }, context: 1, attachment_size_limit: 1e7, app_permissions: '0' });
  const form = (await fire({ ...base(), type: 3, message: W.messageOf(TEXT, {}), data: { custom_id: `appeals:dm:${G}:open`, component_type: 2 } })).find((c) => c.body.type === 9).body.data;
  const answer = await fire({ ...base(), type: 5, data: { custom_id: form.custom_id, components: form.components.map((r) => ({ type: 1, id: 1, components: [{ type: 4, id: 2, custom_id: r.components[0].custom_id, value: TALL }] })) } });
  assert.ok(answer.some((c) => c.path === `/channels/${LOG}/messages`), 'the staff gets it');
  assert.equal(get('SELECT ban_guild FROM appeals').ban_guild, G);
  const other = await fire({ ...base(), type: 3, message: W.messageOf(TEXT, {}), data: { custom_id: 'appeals:dm:999999999999999999:open', component_type: 2 } });
  assert.equal(other.length, 0, 'a server that is not ours');
});

// ---- Tickets ------------------------------------------------------------------------
it('ticket setup: category, public panel, private log, and it is on', async () => {
  off();
  const setup = () => since(() => runAction(G, mod('tickets'), 'setup', { staffRoles: [R_VIP], category: '', rules: TEXT, docs: 'https://example.com/help' }, OWNER));
  const sent = await setup();
  const cfg = cfgOf('tickets');
  assert.deepEqual([getModule(G, mod('tickets')).enabled, cfg.staffRoles, cfg.keepDays], [true, [R_VIP], 30]);
  assert.ok(cfg.category && cfg.logChannel);
  assert.match(said(sent), /example\.com\/help/);
  const log = made(sent).at(-1);
  assert.ok(BigInt(log.permission_overwrites.find((o) => o.id === G).deny) & P.ViewChannel);
  assert.equal(made(await setup()).length, 0);
  assert.equal(cfgOf('tickets').panelText, cfg.panelText, 'the links are not added twice');
});

it('a setup cannot give a role the admin could not give', async () => {
  off();
  guild.members._add(W.member(OTHER, [R_MEMBER]));
  await assert.rejects(runAction(G, mod('tickets'), 'setup', { staffRoles: [R_ADMIN] }, OTHER), /Your own role/);
});

it('a thread ticket opens under the panel, and the staff gets in without a ping', async () => {
  off(); run('DELETE FROM tickets');
  set('tickets', { where: 'thread', staffRoles: [R_VIP], pingStaff: false, threadChannel: LOG });
  guild.members._add(W.member(USER, [R_MEMBER]));
  const sent = await W.rawCommand({ name: 'ticket', type: 1, options: [] }, USER);
  assert.ok(sent.some((c) => c.path === `/channels/${LOG}/threads`), 'not where the command was typed');
  assert.ok(!sent.some((c) => c.method === 'POST' && c.body.content?.includes(`<@&${R_VIP}>`)), 'no notification');
  assert.ok(sent.some((c) => c.method === 'PATCH' && c.body.content?.includes(`<@&${R_VIP}>`)));
});

// Messages of a channel as Discord would give them, newest first. Other channels are empty, or gone.
const withMessages = (t, talk, gone = []) => {
  const { get: read } = W.client.rest;
  t.after(() => { W.client.rest.get = read; });
  W.client.rest.get = async (path, o) => {
    const m = /^\/channels\/(\d+)(\/messages)?$/.exec(path.split('?')[0]);
    if (m && gone.includes(m[1])) throw new Error('Unknown Channel');
    if (!m?.[2]) return read(path, o);
    return /before/.test(String(o?.query)) ? [] : (talk[m[1]] ?? []).map(([id, uid, content]) => ({ ...W.messageOf(m[1], { content }), id, author: W.user(uid, W.NAMES[uid]) })).reverse();
  };
};
const ticket = (more = {}) => { const t = { channel_id: TEXT, user_id: USER, type: 'main', closed: 0, number: 7, ...more }; return Number(run('INSERT INTO tickets (guild_id, channel_id, user_id, created_at, number, message_id, type, closed) VALUES (?, ?, ?, 1, ?, ?, ?, ?)', G, t.channel_id, t.user_id, t.number, '900000000000000099', t.type, t.closed).lastInsertRowid); };
const desk = () => mod('tickets').desk;
const as = (userId, adminOf = []) => ({ userId, adminOf });
const see = (id, who) => desk().get({ id, ...who });
const act = (id, action, body, who = as(ADMIN)) => since(() => desk().act({ id, action, body, ...who }));
// Messages are read again after 3 seconds.
const soon = (t) => { const { now } = Date; t.after(() => { Date.now = now; }); Date.now = () => now() + 4000; };
const texts = (t) => t.messages.map((m) => m.text);
const staffTickets = (more = {}) => {
  off(); for (const table of ['tickets', 'ticket_transcripts', 'ticket_replies', 'ticket_notes']) run(`DELETE FROM ${table}`);
  set('tickets', { staffRoles: [R_VIP], keepDays: 30, closeMode: 'lock', ...more });
  guild.members._add(W.member(ADMIN, [R_ADMIN, R_VIP])); guild.members._add(W.member(USER, [R_MEMBER])); guild.members._add(W.member(OTHER, [R_MEMBER]));
};
const M1 = '900000000000000011', M2 = '900000000000000012', M3 = '900000000000000013';

it('a ticket on the site is for its member, who only reads, and for the staff', async (t) => {
  staffTickets(); withMessages(t, { [TEXT]: [[M1, USER, 'help me'], [M2, OTHER, 'from the staff']] });
  const id = ticket();
  run('INSERT INTO ticket_notes (ticket_id, guild_id, author_id, text, created_at) VALUES (?, ?, ?, ?, 1)', id, G, ADMIN, 'secret note');
  const mine = await see(id, as(USER));
  assert.deepEqual(texts(mine), ['help me', 'from the staff'], 'an open ticket is live');
  assert.equal(mine.staff, null);
  assert.ok(!JSON.stringify(mine).includes('secret note'), 'staff notes stay with the staff');
  assert.equal((await see(id, as(ADMIN))).staff.notes.length, 1);
  assert.ok((await see(id, as('1', [G]))).staff, 'an admin of the site');
  for (const who of [as(OTHER), as('1')]) { assert.equal(await see(id, who), null); assert.equal(desk().list({ guildId: G, view: 'open', ...who }), null); }
  for (const who of [as(USER), as(OTHER)]) for (const [action, body] of [['reply', { text: 'x' }], ['close', {}], ['restore', {}], ['edit', { priority: 'high' }], ['note', { text: 'x' }]]) {
    const sent = await act(id, action, body, who);
    assert.equal(sent.result, null, action); assert.equal(sent.length, 0, action);
  }
  assert.equal((await act(id, 'constructor', {})).result, null);
});

it('the staff of one type does not see the others', async () => {
  const types = ['help', 'money'].map((key) => ({ key, label: key, staffRoles: key === 'money' ? [R_MEMBER] : [], questions: [] }));
  staffTickets({ types });
  const help = ticket({ type: 'help', user_id: ADMIN, number: 1 }), money = ticket({ type: 'money', user_id: ADMIN, number: 2 });
  ticket({ type: 'removed', user_id: ADMIN, number: 3 });
  const list = desk().list({ guildId: G, view: 'open', ...as(OTHER) });
  assert.deepEqual(list.items.map((x) => x.id), [money]);
  assert.equal(list.counts.open, 1, 'the numbers do not tell either');
  assert.equal(await see(help, as(OTHER)), null);
  assert.equal(desk().list({ guildId: G, view: 'open', ...as(ADMIN) }).items.length, 3);
  assert.deepEqual(desk().list({ guildId: G, view: 'open', q: '#0002', ...as(ADMIN) }).items.map((x) => x.number), [2]);
  assert.equal(desk().list({ guildId: G, view: 'open', q: 'admin', ...as(ADMIN) }).items.length, 3, 'by name');
  assert.equal(desk().list({ guildId: G, view: 'open', q: "%' OR 1=1", ...as(ADMIN) }).items.length, 0);
});

it('an answer from the site: signed, shown under its author, and only theirs to change', async (t) => {
  staffTickets(); const id = ticket();
  const sent = await act(id, 'reply', { text: 'Hello @everyone' });
  const post = sent.find((c) => c.method === 'POST' && c.path === `/channels/${TEXT}/messages`);
  assert.match(post.body.content, /^Hello @everyone\n-# 💬 admin$/);
  assert.deepEqual(post.body.allowed_mentions, { parse: [], users: [USER] }, 'nobody else can be pinged');
  const { message_id } = get('SELECT * FROM ticket_replies');
  withMessages(t, { [TEXT]: [[message_id, W.BOT, post.body.content]] }); soon(t);
  const [m] = (await see(id, as(ADMIN))).messages;
  assert.deepEqual([m.by, m.bot, m.text, m.mine], [ADMIN, false, 'Hello @everyone', true]);
  await assert.rejects(act(id, 'editReply', { message: message_id, text: 'no' }, as('1', [G])), /your own/);
  const edited = await act(id, 'editReply', { message: message_id, text: 'Better' });
  assert.ok(edited.some((c) => c.method === 'PATCH' && c.path.endsWith(message_id) && c.body.content.startsWith('Better')));
  await assert.rejects(act(id, 'editReply', { message: M1, text: 'no' }), /your own/, 'not the messages of others');
  await assert.rejects(act(id, 'reply', { text: 'x'.repeat(1801) }));
  assert.ok((await act(id, 'deleteReply', { message: message_id })).some((c) => c.method === 'DELETE' && c.path.endsWith(message_id)));
  assert.equal(all('SELECT * FROM ticket_replies').length, 0);
});

it('type, priority and who handles it change from the site, with the card in Discord', async (t) => {
  keepRules(t);
  staffTickets({ types: [{ key: 'help', label: 'Help', staffRoles: [], questions: [] }, { key: 'money', label: 'Money', staffRoles: [R_MEMBER], questions: [] }] });
  const id = ticket({ type: 'help' });
  const sent = await act(id, 'edit', { type: 'money', priority: 'urgent', claimed: ADMIN });
  assert.ok(sent.some((c) => c.path === `/channels/${TEXT}/permissions/${R_MEMBER}`), 'the staff of the new type gets in');
  assert.ok(sent.some((c) => c.method === 'PATCH' && c.path.endsWith('900000000000000099')), 'the card is redrawn');
  const row = get('SELECT * FROM tickets WHERE id = ?', id);
  assert.deepEqual([row.type_label, row.priority, row.claimed_by], ['Money', 'urgent', ADMIN]);
  await assert.rejects(act(id, 'edit', { claimed: OWNER.replace('1', '9') }), /not in the staff/);
  await assert.rejects(act(id, 'edit', { user_id: OTHER }), 'nothing else can be changed');
});

it('closing sends the link to the member; restoring makes the channel again and loses nothing', async (t) => {
  staffTickets({ closeMode: 'delete' });
  const ROOM = '900000000000000500', id = ticket({ channel_id: ROOM });
  W.client.actions.ChannelCreate.handle({ id: ROOM, guild_id: G, type: 0, name: 'ticket-0007', permission_overwrites: [] });
  const talk = { [ROOM]: [[M1, USER, 'before']] }, gone = [];
  withMessages(t, talk, gone);
  const closed = await act(id, 'close', { reason: 'done' });
  assert.ok(closed.some((c) => c.path === '/users/@me/channels') && said(closed).includes(`/t/tickets/${id}`), 'the link goes by private message');
  assert.deepEqual([get('SELECT * FROM tickets').closed, texts(await see(id, as(USER)))], [1, ['before']]);
  assert.equal(desk().list({ guildId: G, view: 'kept', ...as(ADMIN) }).items.length, 1);
  // At once: the channel is still there and must not be deleted 5 seconds later.
  const early = await act(id, 'restore', {});
  assert.equal(made(early).length, 0);
  assert.equal(get('SELECT closed FROM tickets').closed, 0);
  await act(id, 'close', {});
  await new Promise((r) => setTimeout(r, 5200)); await W.settle();
  assert.equal(W.calls.filter((c) => c.method === 'DELETE' && c.path === `/channels/${ROOM}`).length, 1, 'only the second closing deletes it');
  guild.channels.cache.delete(ROOM); gone.push(ROOM);
  const later = await act(id, 'restore', {});
  const [room] = made(later), row = get('SELECT * FROM tickets');
  assert.ok(room.permission_overwrites.some((o) => o.id === USER && o.type === 1) && room.permission_overwrites.some((o) => o.id === R_VIP));
  assert.ok(row.closed === 0 && row.channel_id !== ROOM && row.number === 7);
  talk[row.channel_id] = [[M3, USER, 'after']]; soon(t);
  run('UPDATE ticket_transcripts SET saved_at = 1'); await job('tickets', 1);
  assert.deepEqual(texts(await see(id, as(ADMIN))), ['before', 'after'], 'an open ticket keeps its past');
  set('tickets', { ...cfgOf('tickets'), closeMode: 'lock' });
  await act(id, 'close', {});
  assert.deepEqual(texts(await see(id, as(USER))), ['before', 'after'], 'closing again keeps both parts');
});

it('transcripts go after the chosen time, or stay forever; erased people are gone from them', async () => {
  staffTickets(); const id = ticket({ closed: 1 });
  const page = JSON.stringify([{ id: M1, at: 1, by: USER, name: 'user', text: 'a', files: [] }, { id: M2, at: 2, by: OTHER, name: 'other', text: 'b', files: [] }]);
  const save = (days) => run('INSERT OR REPLACE INTO ticket_transcripts VALUES (?, ?, ?, ?, ?)', id, G, USER, page, Math.floor(Date.now() / 1000) - days * 86400);
  const left = async (keepDays, age) => { set('tickets', { staffRoles: [R_VIP], keepDays }); save(age); await job('tickets', 1); return all('SELECT * FROM ticket_transcripts').length; };
  assert.deepEqual([await left('30', 29), await left(30, 31), await left(365, 364), await left(-1, 9000), await left(0, 1)], [1, 0, 1, 1, 0]);
  assert.equal(cfgOf('tickets').keepDays, 0);
  save(1); mod('tickets').onErase(OTHER);
  assert.deepEqual(texts(await see(id, as(USER))), ['a']);
  run('INSERT INTO ticket_notes (ticket_id, guild_id, author_id, text, created_at) VALUES (?, ?, ?, ?, 1)', id, G, ADMIN, 'about them');
  run('DELETE FROM tickets'); mod('tickets').onErase(USER);
  assert.equal(all('SELECT * FROM ticket_notes').length, 0, 'notes about an erased member go too');
});

it('the site: signed in only, and staff who are not admins get the tickets and nothing else', async () => {
  staffTickets(); const id = ticket();
  const { buildApp } = await import('../server/http.js'), { COOKIE, createSession, upsertUser } = await import('../server/auth.js');
  guild.members._add(W.member(OTHER, [R_VIP]));
  const app = await buildApp();
  const call = (uid, url, method = 'GET', payload) => app.inject({ method, url, payload, ...(uid ? { cookies: { [COOKIE]: createSession(uid) } } : {}) });
  for (const uid of [USER, OTHER]) upsertUser({ id: uid, username: W.NAMES[uid], global_name: null, avatar: null });
  assert.equal((await call(null, `/api/tickets/${id}`)).statusCode, 401);
  assert.equal((await call(USER, `/api/tickets?guild=${G}`)).statusCode, 404);
  assert.equal((await call(USER, `/api/tickets/${id}/close`, 'POST', {})).statusCode, 404);
  assert.equal((await call(USER, '/api/me')).json().tickets, false);
  const me = (await call(OTHER, '/api/me')).json();
  assert.deepEqual([me.admin, me.tickets], [false, true]);
  assert.equal((await call(OTHER, '/api/admin/guilds')).statusCode, 403);
  assert.equal((await call(OTHER, `/api/tickets?guild=${G}`)).json().items.length, 1);
  assert.equal((await call(OTHER, `/api/tickets/${id}/note`, 'POST', { text: 'hi' })).json().ticket.staff.notes[0].text, 'hi');
  assert.equal((await call(OTHER, `/api/tickets/${id}/reply`, 'POST', { text: '' })).statusCode, 400);
  const next = async (to) => decodeURIComponent((await app.inject(`/api/auth/login?next=${encodeURIComponent(to)}`)).cookies.find((c) => /state/.test(c.name)).value).split('|')[1];
  assert.equal(await next('/t/tickets/4'), '/t/tickets/4');
  for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', '/api/admin/backup', '/a|b']) assert.equal(await next(bad), '/', bad);
  await app.close();
});

it('the store never offers an older version as an update', async (t) => {
  const { newer } = await import('../server/installer.js');
  assert.deepEqual([['3.2.0', '2.1.0'], ['2.1.0', '3.2.0'], ['1.0.0', '1.0.0'], ['1.10.0', '1.9.0'], ['1.0.0', null]].map(([a, b]) => newer(a, b)), [true, false, false, true, true]);
  const source = process.env.MODULES_SOURCE, shop = mkdtempSync(join(tmpdir(), 'shop-'));
  t.after(() => { if (source === undefined) delete process.env.MODULES_SOURCE; else process.env.MODULES_SOURCE = source; rmSync(shop, { recursive: true, force: true }); });
  process.env.MODULES_SOURCE = shop;
  const entry = (name, version) => ({ ...JSON.parse(readFileSync(join(MODULES_DIR, name, 'module.json'), 'utf8')), version });
  writeFileSync(join(shop, 'index.json'), JSON.stringify([entry('tickets', '2.1.0'), entry('verification', '99.0.0')]));
  const { buildApp } = await import('../server/http.js'), { COOKIE, createSession, upsertUser } = await import('../server/auth.js');
  upsertUser({ id: OWNER, username: 'owner', global_name: null, avatar: null });
  const app = await buildApp();
  const { items } = (await app.inject({ url: '/api/admin/store', cookies: { [COOKIE]: createSession(OWNER) } })).json();
  assert.deepEqual(items.map((m) => [m.name, m.update]), [['tickets', false], ['verification', true]]);
  await app.close();
});

// ---- On 1.8 ---------------------------------------------------------------------------
it('GuildOP 1.8 gets the modules without what it cannot do', async () => {
  const { v2 } = await import('../server/v2.js');
  const { form, answers, fold, more, bar, ...old } = v2;
  for (const n of NAMES) {
    const factory = (await import(`file://${join(SOURCE, n, 'index.js').replaceAll('\\', '/')}`)).default;
    const { z } = await import('zod');
    const m = factory({ z, discord: W.discordJs, client: W.client, db: { run, get, all }, tr: (t) => t.en, fill: (s) => s, now: () => 1, v2: old, send: async () => null, config: { mainGuild: G, publicUrl: '' } });
    const cfg = m.schema.parse({});
    assert.ok(!m.actions.some((a) => a.key === 'setup'), n);
    assert.ok(!('invite' in cfg) && !('keepDays' in cfg), n);
    for (const f of m.fields) if (f.key) assert.ok(f.key in cfg, `${n}.${f.key}`);
  }
});
