// What search engines read, creating channels and roles from the panel, and the translations of the site.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
process.env.TEST_PROD = '1';
const W = await import('./world.js');
const { buildApp } = await import('../server/http.js');
const { COOKIE, createSession, upsertUser } = await import('../server/auth.js');
const { run } = await import('../server/db.js');
const { pageWriter, sitemap, splitPath } = await import('../server/seo.js');
const { siteSettings } = await import('../server/settings.js');
W.build();
const app = await buildApp();
const { ADMIN, USER, G, CATEGORY, LOG } = W;
upsertUser({ id: ADMIN, username: 'admin', avatar: null });
const cookie = `${COOKIE}=${createSession(ADMIN)}`;
const go = (method, url, body, headers = {}) => app.inject({ method, url, payload: body, headers: { cookie, ...(method !== 'GET' ? { origin: 'https://guild.test' } : {}), ...headers } });

const dir = mkdtempSync(join(tmpdir(), 'guildop-seo-'));
writeFileSync(join(dir, 'index.html'), '<!doctype html><html lang="en"><head><title>GuildOP</title></head><body><div id="root"></div></body></html>');
const write = pageWriter(dir);
const built = existsSync(resolve(import.meta.dirname, '../web/dist/index.html'));

run("INSERT INTO pages (id, slug, title, body, published, in_nav, position, updated_at) VALUES (1, 'rules', 'Rules', '# Rules\n\nBe **kind** to [others](https://x.test).', 1, 1, 0, 1)");

test('a translated text has its own address, and the others point to the usual one', async () => {
  assert.equal((await go('PUT', '/api/admin/translations/page/1/fr', { title: 'Règlements', body: 'Sois gentil.' })).statusCode, 200);
  const fr = write('/p/rules', 'fr');
  assert.match(fr.html, /<html lang="fr" dir="ltr" data-base="\/fr">/);
  assert.match(fr.html, /<title>Règlements · /);
  assert.match(fr.html, /rel="canonical" href="https:\/\/guild\.test\/fr\/p\/rules"/);
  assert.match(fr.html, /hreflang="en" href="https:\/\/guild\.test\/p\/rules"/);
  assert.match(fr.html, /hreflang="x-default" href="https:\/\/guild\.test\/p\/rules"/);
  const en = write('/p/rules', 'en');
  assert.match(en.html, /name="description" content="Be kind to others\."/);
  assert.match(en.html, /data-base=""/);
  // Not translated: the same text in another place is not a second page.
  assert.match(write('/p/privacy', 'fr').html, /rel="canonical" href="https:\/\/guild\.test\/p\/privacy"/);
  assert.equal((await go('GET', '/api/pages/rules?lang=fr')).json().title, 'Règlements');
  assert.equal((await go('GET', '/api/pages/rules')).json().title, 'Rules');
  assert.equal((await go('GET', '/api/site?lang=fr')).json().nav[0].title, 'Règlements');
  assert.match(sitemap(), /<loc>https:\/\/guild\.test\/fr\/p\/rules<\/loc>/);
});

test('what admins write cannot leave its place in the page', () => {
  run("UPDATE pages SET title = '</title><script>alert(1)</script> $& \"x' WHERE id = 1");
  const { html } = write('/p/rules', 'en');
  assert.ok(!html.includes('<script>alert') && html.includes('$&amp;'), html);
});

test('pages that do not exist, and private ones', () => {
  assert.equal(write('/p/nothing', 'en').status, 404);
  assert.equal(write('/whatever', 'en').status, 404);
  assert.equal(write('/p/rules/more', 'en').status, 404);
  assert.equal(write('/%E0%A4%A', 'en').status, 404, 'a broken address');
  for (const p of ['/admin/modules', '/me', '/members/123', ...(siteSettings().membersPublic ? [] : ['/members', '/leaderboard'])]) assert.match(write(p, 'en').html, /name="robots" content="noindex"/, p);
});

test('an address never leads to another website', () => {
  assert.deepEqual(splitPath('/fr//evil.test'), { lang: 'fr', prefix: 'fr', path: '/evil.test' });
  assert.equal(splitPath('/FR/news').path, '/news');
  assert.equal(splitPath('/news').lang, siteSettings().locale);
});

test('addresses, as they are served', { skip: !built && 'needs npm run build' }, async () => {
  assert.equal((await go('GET', '/')).statusCode, 200);
  assert.match((await go('GET', '/index.html')).body, /data-base/);
  assert.match((await go('GET', '/fr')).body, /lang="fr"/);
  const own = await go('GET', '/en/news?page=2');
  assert.deepEqual([own.statusCode, own.headers.location], [302, '/news?page=2'], 'the language of the site has no prefix');
  assert.equal((await go('GET', '/en//evil.test')).headers.location, '/evil.test');
  assert.equal((await go('GET', '/en/\\evil.test')).headers.location, '/evil.test');
  assert.equal((await go('GET', '/nope')).statusCode, 404);
  assert.match((await go('GET', '/robots.txt')).body, /Sitemap: https:\/\/guild\.test\/sitemap\.xml/);
  assert.match((await go('GET', '/sitemap.xml')).headers['content-type'], /xml/);
  assert.equal((await go('GET', '/api/nope')).statusCode, 404);
});

test('the words of a language, once', async () => {
  const r = await go('GET', '/api/locales/fr');
  assert.equal(r.json().site.admin, 'Tableau de bord');
  assert.equal((await go('GET', '/api/locales/fr', undefined, { 'if-none-match': r.headers.etag })).statusCode, 304);
  assert.equal((await go('GET', '/api/locales/xx')).statusCode, 404);
  assert.ok((await go('GET', '/api/locales/fr/content')).json().pages.length);
});

test('one setting saved alone leaves the others', async () => {
  await go('PUT', '/api/admin/settings', { simpleText: true, tagline: 'Hello' });
  const { theme } = siteSettings();
  assert.equal((await go('PUT', '/api/admin/settings', { theme })).statusCode, 200);
  assert.deepEqual([siteSettings().simpleText, siteSettings().tagline], [true, 'Hello']);
  await go('PUT', '/api/admin/settings', { simpleText: false });
});

test('channels and roles made from the panel', async () => {
  const from = W.calls.length;
  const sent = (path) => W.calls.slice(from).filter((c) => c.method === 'POST' && c.path === path).map((c) => c.body);
  const hidden = await go('POST', `/api/admin/guilds/${G}/channels`, { name: 'reports', type: 'text', private: true });
  assert.equal(hidden.statusCode, 200, hidden.body);
  const first = sent(`/guilds/${G}/channels`)[0];
  assert.ok(first.permission_overwrites.some((o) => o.id === G && BigInt(o.deny) & 1024n), 'hidden from everyone');
  assert.ok(hidden.json().meta.channels.some((c) => c.id === hidden.json().id), 'the answer has the new list');
  // "logs" exists and everyone sees it: the private one is another channel. The public one is used again.
  assert.notEqual((await go('POST', `/api/admin/guilds/${G}/channels`, { name: 'Logs', type: 'text', private: true })).json().id, LOG);
  assert.equal((await go('POST', `/api/admin/guilds/${G}/channels`, { name: 'Logs', type: 'text' })).json().id, LOG);
  const readOnly = await go('POST', `/api/admin/guilds/${G}/channels`, { name: 'welcome', type: 'text', parentId: CATEGORY, readOnly: true });
  assert.equal(readOnly.statusCode, 200);
  assert.ok(sent(`/guilds/${G}/channels`).at(-1).permission_overwrites.some((o) => o.id === G && BigInt(o.deny) & 2048n && !(BigInt(o.deny) & 1024n)), 'everyone reads, nobody writes');
  const role = await go('POST', `/api/admin/guilds/${G}/roles`, { name: 'Member of the year' });
  assert.equal(role.statusCode, 200, role.body);
  assert.equal(JSON.parse(JSON.stringify(sent(`/guilds/${G}/roles`)[0])).permissions, '0', 'a new role can do nothing more');
  assert.equal((await go('POST', `/api/admin/guilds/${G}/roles`, { name: 'x', permissions: '8' })).statusCode, 400);
  assert.equal((await go('POST', `/api/admin/guilds/${G}/channels`, { name: 'x', type: 'text', parentId: USER })).statusCode, 400);
});

test('the guides of GuildOP are only on the site that asks for them', async () => {
  const { config } = await import('../server/config.js');
  assert.equal(config.SHOW_DOCS, false);
  assert.equal((await go('GET', '/api/site')).json().docs, false);
  assert.equal((await go('GET', '/api/docs')).statusCode, 404);
  assert.equal(write('/docs/start', 'en').status, 404);
  assert.ok(!sitemap().includes('/docs'));
  config.SHOW_DOCS = true;
  try { assert.equal(write('/docs/start', 'en').status, 200); assert.ok(sitemap().includes('/docs/start')); } finally { config.SHOW_DOCS = false; }
});

test('a page made of blocks, and a menu entry that opens a store', async () => {
  const page = { title: 'Shop', body: 'Hello there.\n\n```guildop\n{"type":"cards","items":[{"title":"Mug","price":"15 $","text":"Holds coffee","image":"https://x.test/a.png","url":"javascript:alert(1)"}]}\n```', published: true, inNav: true, position: 1 };
  assert.equal((await go('POST', '/api/admin/pages', page)).statusCode, 200);
  assert.match(write('/p/shop', 'en').html, /name="description" content="Hello there\. Mug\. Holds coffee\."/);
  assert.equal((await go('GET', '/api/pages/shop')).json().body, page.body);

  for (const link of ['http://x.test', 'javascript:alert(1)', '//x.test']) assert.equal((await go('POST', '/api/admin/pages', { ...page, title: 'Merch', link })).statusCode, 400, link);
  assert.equal((await go('POST', '/api/admin/pages', { ...page, title: 'Merch', body: '', link: 'https://store.test/' })).statusCode, 200);
  assert.deepEqual((await go('GET', '/api/site')).json().nav.find((n) => n.slug === 'merch'), { slug: 'merch', link: 'https://store.test/', title: 'Merch' });
  assert.equal((await go('GET', '/api/pages/merch')).statusCode, 404);
  assert.equal(write('/p/merch', 'en').status, 404);
  assert.ok(!sitemap().includes('/p/merch') && sitemap().includes('/p/shop'));
});
