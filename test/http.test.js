// The website, as production runs it: who may do what, and what never leaves the server.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
process.env.TEST_PROD = '1';
const W = await import('./world.js');
const { buildApp } = await import('../server/http.js');
const { COOKIE, createSession, upsertUser } = await import('../server/auth.js');
const { all, run } = await import('../server/db.js');
const { modules, getModule } = await import('../server/modules/index.js');
const { z } = await import('zod');
W.build();
modules.push({ name: 'vault', title: { en: 'Vault', fr: 'Coffre' }, description: { en: '', fr: '' }, schema: z.object({ key: z.string().default(''), role: z.string().nullable().default(null) }), fields: [{ key: 'key', type: 'secret', label: { en: 'K', fr: 'K' } }, { key: 'role', type: 'role', label: { en: 'R', fr: 'R' } }], installed: true });
const app = await buildApp();
const { ADMIN, OWNER, USER, G, R_ADMIN, R_VIP } = W;
for (const u of [ADMIN, OWNER, USER]) upsertUser({ id: u, username: W.NAMES[u], avatar: null });
const cookies = Object.fromEntries([ADMIN, OWNER, USER].map((u) => [u, createSession(u)]));
const go = (method, url, { as, body, origin = 'https://guild.test', headers = {} } = {}) => app.inject({ method, url, payload: body, headers: { ...(as ? { cookie: `${COOKIE}=${cookies[as]}` } : {}), ...(method !== 'GET' && origin ? { origin } : {}), ...headers } });

test('strangers and members cannot reach the admin', async () => {
  const routes = [['GET', `/api/admin/guilds/${G}/modules`], ['GET', '/api/admin/privacy'], ['GET', `/api/admin/privacy/person/${OWNER}`], ['DELETE', `/api/admin/privacy/person/${OWNER}`], ['PUT', '/api/admin/settings'], ['GET', '/api/admin/store'], ['GET', '/api/admin/backup'], ['POST', '/api/admin/restart'], ['PUT', `/api/admin/guilds/${G}/modules/welcome`], ['POST', `/api/admin/guilds/${G}/logging/setup`], ['POST', `/api/admin/guilds/${G}/channels`], ['POST', `/api/admin/guilds/${G}/roles`], ['GET', '/api/admin/settings'], ['GET', '/api/admin/translations/site/0'], ['PUT', '/api/admin/translations/site/0/fr']];
  for (const [m, url] of routes) {
    assert.equal((await go(m, url)).statusCode, 401, `${m} ${url} stranger`);
    assert.equal((await go(m, url, { as: USER })).statusCode, 403, `${m} ${url} member`);
  }
  assert.equal((await go('GET', `/api/admin/guilds/999999999999999999/modules`, { as: ADMIN })).statusCode, 403);
});

test('only the owner of the server can download the database', async () => {
  assert.equal((await go('GET', '/api/admin/backup', { as: ADMIN })).statusCode, 403);
  const r = await go('GET', '/api/admin/backup', { as: OWNER });
  assert.equal(r.statusCode, 200);
  assert.equal(r.rawPayload.subarray(0, 15).toString(), 'SQLite format 3');
});

test('the test sign-in does not exist in production', async () => {
  assert.equal((await go('GET', '/api/dev/login?as=admin')).statusCode, 404);
});

test('a write from another site is refused', async () => {
  const body = { enabled: true, config: {} };
  for (const opts of [{ origin: 'https://evil.test' }, { origin: null }, { origin: null, headers: { 'sec-fetch-site': 'cross-site' } }, { origin: 'https://guild.test.evil.test' }]) assert.equal((await go('PUT', `/api/admin/guilds/${G}/modules/vault`, { as: ADMIN, body, ...opts })).statusCode, 403, JSON.stringify(opts));
  assert.equal((await go('PUT', `/api/admin/guilds/${G}/modules/vault`, { as: ADMIN, body })).statusCode, 200);
});

test('secrets are encrypted at rest and masked in the panel', async () => {
  const url = `/api/admin/guilds/${G}/modules/vault`;
  const put = await go('PUT', url, { as: ADMIN, body: { enabled: true, config: { key: 'hunter2-secret' } } });
  assert.ok(!put.body.includes('hunter2-secret'));
  assert.ok(!(await go('GET', `/api/admin/guilds/${G}/modules`, { as: ADMIN })).body.includes('hunter2-secret'));
  assert.ok(!all('SELECT config FROM module_config').some((r) => r.config.includes('hunter2-secret')));
  await go('PUT', url, { as: ADMIN, body: { enabled: true, config: put.json().config } });
  assert.equal(getModule(G, modules.at(-1)).config.key, 'hunter2-secret', 'saving the mask keeps the secret');
});

test('an admin cannot hand out a role above their own', async () => {
  const url = `/api/admin/guilds/${G}/modules/vault`;
  assert.equal((await go('PUT', url, { as: ADMIN, body: { enabled: true, config: { role: R_ADMIN } } })).statusCode, 403);
  assert.equal((await go('PUT', url, { as: ADMIN, body: { enabled: true, config: { role: R_VIP } } })).statusCode, 200);
  assert.equal((await go('PUT', url, { as: OWNER, body: { enabled: true, config: { role: R_ADMIN } } })).statusCode, 200);
});

test('security headers and cookies', async () => {
  const r = await go('GET', '/api/site');
  for (const h of ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options', 'permissions-policy']) assert.ok(r.headers[h], h);
  const login = await go('GET', '/api/auth/login');
  assert.match(String(login.headers['set-cookie']), /__Host-.*HttpOnly.*Secure/i);
  assert.match(COOKIE, /^__Host-/);
});

test('the visitor address cannot be forged to escape the rate limit', async () => {
  const hit = async (n) => (await go('GET', '/api/auth/login', { headers: { 'cf-connecting-ip': `203.0.113.${n}` } })).statusCode;
  let last;
  for (let n = 1; n < 80; n++) last = await hit(n);
  assert.equal(last, 429);
});

test('the GitHub webhook needs a valid signature', async () => {
  const payload = JSON.stringify({ zen: 'x' });
  const send = (sig) => app.inject({ method: 'POST', url: '/api/github/webhook', payload, headers: { 'content-type': 'application/json', 'x-github-event': 'ping', 'x-hub-signature-256': sig } });
  assert.ok((await send('sha256=00')).statusCode >= 400);
  assert.ok((await send(`sha256=${createHmac('sha256', 'testsecret').update(payload).digest('hex')}`)).statusCode < 300);
});

test('a commit pushed to two branches is posted once', async () => {
  const { config } = await import('../server/config.js');
  const { rest } = await import('../server/discord.js');
  const before = [rest.post, config.GITHUB_CHANGELOG_CHANNEL_ID];
  const sent = [];
  let down = false;
  rest.post = async (_, { body }) => { if (down) throw new Error('down'); sent.push(body.embeds[0].title); };
  config.GITHUB_CHANGELOG_CHANNEL_ID = '1';
  const push = (branch, ...ids) => {
    const payload = JSON.stringify({ ref: `refs/heads/${branch}`, compare: 'https://x.test', repository: { full_name: 'a/b' }, commits: ids.map((id) => ({ id, message: id, url: 'https://x.test', timestamp: '2026-01-01T00:00:00Z', distinct: false })) });
    return app.inject({ method: 'POST', url: '/api/github/webhook', payload, headers: { 'content-type': 'application/json', 'x-github-event': 'push', 'x-hub-signature-256': `sha256=${createHmac('sha256', 'testsecret').update(payload).digest('hex')}` } });
  };
  try {
    await Promise.all([push('test', 'aaaaaaaa'), push('main', 'aaaaaaaa')]);
    assert.equal(sent.length, 1);
    await push('main', 'aaaaaaaa', 'bbbbbbbb');
    assert.equal(sent.length, 2);
    assert.match(sent[1], /1 commit$/, 'only the new one');
    down = true;
    assert.equal((await push('main', 'cccccccc')).statusCode, 500);
    down = false;
    await push('main', 'cccccccc');
    assert.equal(sent.length, 3, 'a post that failed can be sent again');
  } finally { [rest.post, config.GITHUB_CHANGELOG_CHANNEL_ID] = before; }
});

test('modules cannot be sent to the inside network', async () => {
  const { checkUrl, request } = await import('../server/safe-fetch.js');
  for (const u of ['http://127.0.0.1/', 'http://localhost:3000', 'http://[::1]/', 'http://169.254.169.254/latest/meta-data', 'http://10.0.0.1', 'http://192.168.1.1', 'http://2130706433/', 'http://0x7f.1/', 'http://[::ffff:127.0.0.1]/', 'file:///etc/passwd', 'http://user:pw@example.com', 'http://metadata.internal']) assert.throws(() => checkUrl(u), u);
  // A public name that points inside: refused when the socket connects.
  await assert.rejects(request('http://localtest.me/', { timeout: 4000 }));
  assert.ok(checkUrl('https://example.com/a?b=c'));
});

test('only an admin of the main server picks the language of the bot', async () => {
  const body = { botLocale: 'fr', botOnly: true };
  assert.equal((await go('PUT', '/api/admin/settings', { as: USER, body })).statusCode, 403);
  const r = await go('PUT', '/api/admin/settings', { as: ADMIN, body });
  assert.equal(r.statusCode, 200);
  assert.deepEqual([r.json().locale, r.json().botLocale, r.json().botOnly], ['en', 'fr', true], 'the website keeps its own');
  assert.equal((await go('PUT', '/api/admin/settings', { as: ADMIN, body: { botLocale: 'xx' } })).statusCode, 400);
  await go('PUT', '/api/admin/settings', { as: ADMIN, body: { botLocale: '', botOnly: false } });
});

test('everyone can take their data and leave', async () => {
  run("INSERT INTO mod_actions (guild_id, user_id, mod_id, action, reason, created_at) VALUES (?, ?, ?, 'warn', 'spam', 1)", G, USER, ADMIN);
  const mine = (await go('GET', '/api/me/export', { as: USER })).json();
  assert.ok(JSON.stringify(mine).includes('spam') && !JSON.stringify(mine).includes(ADMIN), 'the record is there, not the name of the moderator');
  const r = await go('DELETE', '/api/me', { as: USER });
  assert.equal(r.json().kept.length, 1);
  assert.equal(all('SELECT 1 FROM users WHERE id = ?', USER).length, 0);
  assert.equal((await go('GET', '/api/me', { as: USER })).json().user, null);
});

test('the privacy page exists in both languages without any setup', async () => {
  assert.match((await go('GET', '/api/pages/privacy?lang=fr')).body, /Commission d'accès/);
  assert.match((await go('GET', '/api/pages/privacy?lang=en')).body, /Your rights/);
});
