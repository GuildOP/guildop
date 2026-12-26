// The 7-day trial on other servers, and the settings file that carries on afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
process.env.TRIAL_DAYS = '7';
process.env.TEST_PROD = '1';
const W = await import('./world.js');
const { config } = await import('../server/config.js');
const { all, get, run } = await import('../server/db.js');
const { findModule, getModule, modules, saveModule } = await import('../server/modules/index.js');
const { checkTrials, onJoin, startTrials, trialEnds } = await import('../server/trial.js');
const { buildApp } = await import('../server/http.js');
const { COOKIE, createSession, upsertUser } = await import('../server/auth.js');
const { rest } = await import('../server/discord.js');
const { z } = await import('zod');
const { client, G, OWNER, OTHER, USER } = W;
const T = '222222222222222229', TALK = '400000000000000099', DAY = 86400_000;
W.build();
rest.put = async (path, { body }) => { W.calls.push({ method: 'PUT', path, body }); return []; };

const join = (id, daysAgo = 0) => client.guilds._add({
  id, name: 'Try Me', icon: null, owner_id: OTHER, member_count: 2, joined_at: new Date(Date.now() - daysAgo * DAY).toISOString(), features: [], emojis: [], stickers: [], preferred_locale: 'fr', premium_tier: 0,
  roles: [{ id, name: '@everyone', color: 0, colors: { primary_color: 0 }, hoist: false, position: 0, permissions: String(1024n | 2048n), managed: false, mentionable: false, flags: 0 }],
  channels: [{ id: TALK, name: 'talk', type: 0, guild_id: id, position: 0, permission_overwrites: [], parent_id: null }],
  members: [W.member(OTHER), W.member(W.BOT)], voice_states: [], presences: [], threads: [], stage_instances: [], guild_scheduled_events: [],
});
const said = (from) => JSON.stringify(W.calls.slice(from).filter((c) => c.path === `/channels/${TALK}/messages`));
const extra = (name) => modules.push({ name, title: { en: name }, description: { en: name }, schema: z.object({ key: z.string().default(''), note: z.string().max(20).default('') }), fields: [{ key: 'key', type: 'secret', label: { en: 'Key' } }, { key: 'note', type: 'text', label: { en: 'Note' } }], installed: true });
extra('vault'); extra('appeals');

const app = await buildApp();
upsertUser({ id: OTHER, username: 'other', avatar: null }); upsertUser({ id: OWNER, username: 'owner', avatar: null });
const cookies = { [OTHER]: createSession(OTHER), [OWNER]: createSession(OWNER) };
const go = (method, url, as, body) => app.inject({ method, url, payload: body, headers: { cookie: `${COOKIE}=${cookies[as]}`, origin: 'https://guild.test' } });
const FILE = (id) => `/api/admin/guilds/${id}/settings-file`;

test('a new server gets a welcome in its language, useful modules, and a dashboard for that server only', async () => {
  const from = W.calls.length;
  await startTrials();
  await onJoin(join(T));
  assert.deepEqual(config.guilds, [G, T]);
  assert.ok(getModule(T, findModule('essentials')).enabled && getModule(T, findModule('moderation')).enabled);
  assert.ok(W.calls.slice(from).some((c) => c.method === 'PUT' && c.path.includes(T) && c.body.some?.((x) => x.name === 'help')), 'the commands are there');
  assert.match(said(from), /Merci d'essayer GuildOP|Merci d’essayer GuildOP/);
  assert.equal(trialEnds(G), null);
  const guilds = (await go('GET', '/api/admin/guilds', OTHER)).json();
  assert.deepEqual(guilds.map((g) => [g.id, g.main, g.trialEnds]), [[T, false, trialEnds(T)]]);
  for (const [m, url] of [['GET', `/api/admin/guilds/${G}/modules`], ['GET', FILE(G)], ['POST', FILE(G)], ['GET', '/api/admin/settings'], ['GET', '/api/admin/store'], ['GET', '/api/admin/privacy'], ['GET', '/api/admin/backup']]) assert.equal((await go(m, url, OTHER, m === 'POST' ? {} : undefined)).statusCode, 403, url);
  assert.match((await app.inject('/api/site')).json().trial.invite, /^https:\/\/discord\.com\/oauth2\/authorize\?client_id=\d+&/);
});

test('a module that acts on other servers is not in the trial', async () => {
  const appeals = findModule('appeals');
  assert.equal((await go('PUT', `/api/admin/guilds/${T}/modules/appeals`, OTHER, { enabled: true, config: {} })).statusCode, 400);
  run("INSERT INTO module_config (guild_id, module, enabled, config) VALUES (?, 'appeals', 1, '{}')", T);
  assert.equal(getModule(T, appeals).enabled, false);
  assert.ok(!(await go('GET', `/api/admin/guilds/${T}/modules`, OTHER)).body.includes('"appeals"'));
  assert.equal(saveModule(G, appeals, true, {}).enabled, true, 'the main server keeps it');
});

let file;
test('the settings file has the modules and embeds, not the passwords', async () => {
  saveModule(T, findModule('vault'), true, { key: 'hunter2-secret', note: 'mine' });
  run('INSERT INTO embeds (guild_id, name, payload, created_by, updated_at) VALUES (?, ?, ?, ?, 1)', T, 'Rules', JSON.stringify({ embeds: [{ title: 'Rules' }] }), OTHER);
  const r = await go('GET', FILE(T), OTHER);
  assert.match(r.headers['content-disposition'], /guildop-try-me\.json/);
  assert.ok(!r.body.includes('hunter2') && !r.body.includes('enc:v1') && !r.body.includes(OTHER));
  file = r.json();
  assert.deepEqual(file.modules.find((m) => m.name === 'vault'), { name: 'vault', enabled: true, config: { key: '', note: 'mine' }, secrets: ['key'] });
  assert.equal(file.embeds.length, 1);
});

test('one day before the end it warns once; at the end it leaves and forgets everything about the server', async () => {
  run('INSERT INTO levels (guild_id, user_id, xp) VALUES (?, ?, 5), (?, ?, 7)', T, USER, G, USER);
  const guild = client.guilds.cache.get(T);
  guild.joinedTimestamp = Date.now() - 6.5 * DAY;
  let from = W.calls.length;
  await checkTrials(); await checkTrials();
  assert.equal(JSON.parse(said(from)).length, 1);
  assert.ok(config.guilds.includes(T));
  guild.joinedTimestamp = Date.now() - 7.1 * DAY;
  from = W.calls.length;
  await checkTrials();
  assert.ok(W.calls.slice(from).some((c) => c.method === 'DELETE' && c.path === `/users/@me/guilds/${T}`));
  assert.deepEqual(config.guilds, [G], 'the main server is never left');
  const scoped = all("SELECT name FROM sqlite_master WHERE type = 'table'").map((t) => t.name).filter((t) => all(`PRAGMA table_info("${t}")`).some((c) => c.name === 'guild_id'));
  for (const t of scoped) assert.equal(get(`SELECT COUNT(*) AS n FROM "${t}" WHERE guild_id = ?`, T).n, 0, t);
  assert.equal(get('SELECT xp FROM levels WHERE guild_id = ?', G).xp, 7);
});

test('the file continues on another bot, and a bad part does not stop the rest', async () => {
  client.guilds.cache.delete(T);
  await onJoin(join(T)); // stands for the new bot in the same Discord server
  const bad = { ...file, modules: [...file.modules.map((m) => (m.name === 'levels' ? { ...m, config: { ...m.config, rewards: 'nonsense', xpMin: 'x' } } : m)), { name: 'gone', enabled: true, config: {} }] };
  const r = (await go('POST', FILE(T), OTHER, bad)).json();
  assert.ok(r.done.includes('vault') && r.secrets.includes('vault') && r.embeds === 1);
  assert.ok(r.failed.some((f) => f.title === 'gone'));
  assert.equal(getModule(T, findModule('vault')).config.note, 'mine');
  assert.equal((await go('POST', FILE(T), OTHER, file)).json().embeds, 0, 'opened twice, the embeds are there once');
  assert.equal((await go('POST', FILE(G), OWNER, file)).statusCode, 400, 'another server');
  assert.equal((await go('POST', FILE(T), OTHER, { hello: 1 })).statusCode, 400);
});

test('a server that removes the bot is forgotten, and one too many is turned away', async () => {
  client.emit('guildDelete', client.guilds.cache.get(T));
  assert.deepEqual(config.guilds, [G]);
  assert.equal(get('SELECT COUNT(*) AS n FROM module_config WHERE guild_id = ?', T).n, 0);
  const fakes = Array.from({ length: 50 }, (_, n) => String(700000000000000000n + BigInt(n)));
  config.guilds.push(...fakes);
  client.guilds.cache.delete(T);
  const from = W.calls.length;
  await onJoin(join(T));
  assert.ok(W.calls.slice(from).some((c) => c.path === `/users/@me/guilds/${T}`));
  assert.ok(!config.guilds.includes(T));
});
