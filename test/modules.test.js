// Every module, built in and installed, on the pretend Discord of world.js: does it load, are its settings coherent,
// and does every command, button, menu and form answer? Needs the guildop-modules repository next to this one.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from './world.js';

const SOURCE = resolve(process.env.MODULES_REPO ?? join(import.meta.dirname, '../../guildop-modules'));
const names = existsSync(SOURCE) ? readdirSync(SOURCE).filter((d) => existsSync(join(SOURCE, d, 'module.json'))) : [];
const { MODULES_DIR, loadErrors, loadInstalledModules } = await import('../server/installed.js');
const { attachModules, modules, runAction, saveModule, getModule } = await import('../server/modules/index.js');
const { all } = await import('../server/db.js');
const { inLocale, localize } = await import('../server/i18n.js');
const { languages } = await import('../server/locales.js');
mkdirSync(MODULES_DIR, { recursive: true });
for (const n of names) cpSync(join(SOURCE, n), join(MODULES_DIR, n), { recursive: true });
await loadInstalledModules();
const guild = W.build();

const warnings = [];
console.warn = (m) => warnings.push(String(m));
// Problems pile up so that one run shows them all; each test ends with report().
const problems = [];
const clean = (what) => { for (const w of warnings.splice(0)) problems.push(`${what}: ${w}`); };
const report = () => assert.deepEqual([...new Set(problems.splice(0))], []);

// Settings that make each module do something. Ids come from world.js.
const { TEXT, LOG, VOICE, VOICE2, CATEGORY, R_MEMBER, R_VIP, R_ADMIN, USER, OTHER, ADMIN, OWNER, G } = W;
const CONFIG = {
  welcome: {}, levels: {}, logging: {}, autoroles: {},
  activity: { channel: LOG }, appeals: { staffChannel: LOG, voterRoles: [R_ADMIN] }, bastion: { channel: null }, antinuke: { alertChannel: LOG, quarantineRole: R_VIP },
  antiraid: { alertChannel: LOG }, birthdays: { channel: LOG }, confessions: { channel: LOG, staffChannel: LOG },
  cashtags: { tags: [{ key: 'aa1', trigger: '$rules', response: 'Read them {user}' }] },
  channels: { staffRoles: [R_ADMIN] }, chanstats: { counters: [{ key: 'aa1', type: 'members', name: 'Members: {count}' }] },
  customcommands: { commands: [{ key: 'aa1', name: 'hello', description: 'Says hello', response: 'Hi {user}', addRole: R_VIP }] },
  esport: { teams: [{ key: 'aa1', name: 'Reds', players: `Ann | Entry | CA\n${USER} | IGL`, links: 'Site | https://example.com' }] },
  forms: { forms: [{ key: 'aa1', name: 'Apply', questions: '*Name\n*>Why us?', reviewChannel: LOG, reviewerRoles: [R_ADMIN], acceptRoles: [R_VIP] }] },
  honeypot: { trap: LOG, logChannel: TEXT }, invites: { channel: LOG }, rolemanager: { actions: [{ key: 'aa1', name: 'Recruit', allowed: [R_ADMIN], add: [R_VIP], remove: [R_MEMBER] }] },
  tempvoice: { hubs: [VOICE], category: CATEGORY }, voicesupport: { waiting: VOICE2, rooms: [VOICE], staffChannel: LOG, staffRoles: [R_ADMIN] },
  wordfilter: { logChannel: LOG, lists: [{ key: 'aa1', name: 'Bad', words: 'caca\ntrash talk' }] },
  tickets: { category: CATEGORY, staffRoles: [R_ADMIN] }, suggestions: { channel: LOG }, starboard: { channel: LOG }, verification: { verifiedRoles: [R_VIP], logChannel: LOG }, logs: { channel: LOG },
  rolebuttons: { panels: [{ key: 'aa1', title: 'Roles', roles: [{ roleId: R_VIP, label: 'VIP' }] }] }, tags: { tags: [{ key: 'aa1', name: 'What?', text: 'That.' }] },
};

test('the official modules are found', { skip: !names.length && 'guildop-modules is not next to this repository' }, () => {
  assert.deepEqual(loadErrors, []);
  assert.equal(modules.filter((m) => m.installed).length, names.length);
  clean('loading');
  report();
});

const TYPES = new Set(['text', 'textarea', 'number', 'bool', 'color', 'select', 'role', 'roles', 'channel', 'channels', 'voice', 'voices', 'category', 'rewards', 'list', 'group', 'secret']);
// In English and in French: written in the module, or in locales/fr.json.
const speaks = (o) => o?.en && (o.fr || /^\W*$/.test(o.en) || languages.get('fr').text[o.en]);
test('settings, fields and commands are coherent', () => {
  const seen = new Set();
  for (const m of modules) {
    const cfg = m.schema.parse({});
    const check = (fields, sample, path) => {
      for (const f of fields) {
        assert.ok(TYPES.has(f.type), `${path}: type ${f.type}`);
        if (f.type !== 'group' && sample) assert.ok(f.key in sample, `${path}.${f.key} is not in the settings`);
        if (f.type !== 'list' || f.label) assert.ok(speaks(f.label), `${path}.${f.key} has no label`);
        if (f.type === 'select') for (const o of f.options ?? []) assert.ok(speaks(o.label), `${path}.${f.key} option`);
        if (f.type === 'list') check(f.fields, f.blank, `${path}.${f.key}`);
      }
    };
    check(m.fields ?? [], cfg, m.name);
    const known = new Set((m.fields ?? []).map((f) => f.key));
    if (m.installed) for (const k of Object.keys(cfg)) assert.ok(known.has(k), `${m.name}.${k} cannot be set from the panel`);
    for (const c of m.commands ?? []) {
      const json = localize(c.data.toJSON());
      const key = `${json.type ?? 1}:${json.name}`;
      assert.ok(!seen.has(key), `two modules have the command ${json.name}`);
      seen.add(key);
      assert.ok(json.name_localizations?.fr || json.description_localizations?.fr, `/${json.name} is not in French`);
    }
    for (const p of m.botPermissions ?? []) {
      const { PermissionFlagsBits: P } = W.discordJs;
      const flag = P[{ ManageServer: 'ManageGuild', TimeoutMembers: 'ModerateMembers' }[p.replaceAll(' ', '')] ?? p.replaceAll(' ', '')];
      assert.ok(flag, `${m.name}: unknown permission ${p}`);
      assert.ok(BigInt(W.BOT_PERMISSIONS) & flag, `${m.name} needs ${p}, which the invite link does not ask for`);
    }
    // The privacy page and the erasure depend on this declaration.
    const tables = all("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => r.name);
    for (const t of m.tables ?? []) assert.ok(tables.includes(t), `${m.name}: table ${t}`);
    for (const t of m.tables ?? []) for (const { name } of all(`PRAGMA table_info(${t})`)) if (/^(user|owner|inviter|member|author)_id$/.test(name)) assert.ok(m.userData?.some((d) => d.table === t && d.column === name), `${m.name}: ${t}.${name} is personal data and is not declared`);
  }
});

test('modules turn on', () => {
  for (const m of modules) saveModule(G, m, true, { ...m.schema.parse({}), ...CONFIG[m.name] });
  attachModules();
  clean('turning on');
  report();
});

// Follows everything a reply offers: buttons, menus, forms. Each custom id once per person.
const done = new Set();
async function follow(sent, uid, depth = 0) {
  if (depth > 6) return;
  for (const c of sent) {
    const b = c.body;
    if (/callback$/.test(c.path) && b.type === 9) { done.add(`${uid} ${b.data.custom_id}`); await follow(await W.submit(b.data, uid), uid, depth + 1); clean(`form ${b.data.custom_id}`); continue; }
    const components = b.components ?? b.data?.components;
    if (!components) continue;
    const found = [];
    const walk = (x) => { if (x.custom_id && !x.disabled) found.push(x); (x.components ?? []).forEach(walk); (x.items ?? []).forEach(walk); (x.groups ?? []).forEach(walk); if (x.accessory) walk(x.accessory); };
    components.forEach(walk);
    for (const x of found) {
      const key = `${uid} ${x.custom_id.replace(/\d{17,}/g, '#')}`;
      if (done.has(key)) continue;
      done.add(key);
      const next = await W.press({ components, flags: 32768, channel_id: /^\/channels\/(\d+)/.exec(c.path)?.[1] }, x, uid);
      if (!next.length) problems.push(`${x.custom_id} got no answer`);
      clean(`${x.custom_id} as ${W.NAMES[uid]}`);
      await follow(next, uid, depth + 1);
    }
  }
}

test('every command answers, and everything it offers too', async () => {
  for (const m of modules) {
    for (const c of [...(m.commands ?? []), ...(m.dynamicCommands?.(getModule(G, m).config) ?? [])]) {
      const json = c.data.toJSON();
      const subs = (json.options ?? []).filter((o) => o.type === 1);
      for (const s of subs.length ? subs : [null]) for (const uid of [ADMIN, USER]) {
        const sent = await W.command(json, s, uid);
        if (!sent.some((x) => /callback$/.test(x.path))) problems.push(`/${json.name} ${s?.name ?? ''} got no answer`);
        clean(`/${json.name} ${s?.name ?? ''}`);
        await follow(sent, uid);
      }
    }
  }
  report();
});

const BODY = { 'giveaways.start': { prize: 'A hat', duration: '1h', winners: 1, roles: [] }, 'polls.create': { question: 'Tea?', options: 'Yes\nNo' } };
const ONLINE = new Set(['amp', 'fivem', 'redm', 'freegames', 'github', 'kick', 'twitch', 'patchnotes']); // these call the internet
test('every panel action works, or explains itself', async () => {
  for (const m of modules.filter((x) => !ONLINE.has(x.name))) {
    for (const a of m.actions ?? []) {
      const body = { channelId: a.channel ? TEXT : undefined };
      for (const f of a.fields ?? []) body[f.key] = f.from ? getModule(G, m).config[f.from.list][0]?.[f.from.value] : f.default ?? (f.type === 'number' ? 1 : f.type === 'bool' ? false : f.options?.[0]?.value ?? 'Test');
      Object.assign(body, BODY[`${m.name}.${a.key}`]);
      const from = W.calls.length;
      try { await runAction(G, m, a.key, body); } catch (e) {
        if (/undefined|null|is not a function|Cannot read|Discord would refuse/.test(e.message)) problems.push(`${m.name}.${a.key}: ${e.message}`);
      }
      await W.settle();
      clean(`${m.name}.${a.key}`);
      for (const uid of [USER, ADMIN]) await follow(W.calls.slice(from), uid);
    }
  }
  report();
});

test('events reach the modules without an error', async () => {
  for (const text of ['hello', '$rules please', 'look https://discord.gg/abc', '😀'.repeat(30)]) { await follow(await W.say(text), ADMIN); clean(`message ${text}`); }
  const m = guild.members.cache.get(USER);
  await W.emit('guildMemberAdd', m); clean('join');
  await W.emit('guildMemberUpdate', m, m); clean('member update');
  for (const [uid, ch] of [[USER, VOICE], [USER, null], [OTHER, VOICE2], [OTHER, null]]) { await follow(await W.voice(uid, ch), ADMIN); clean('voice'); }
  await W.emit('guildMemberRemove', m); clean('leave');
  await W.emit('channelDelete', guild.channels.cache.get(VOICE)); clean('channel deleted');
  await W.emit('roleDelete', guild.roles.cache.get(R_VIP)); clean('role deleted');
  report();
});

test('jobs run without an error', async () => {
  for (const m of modules.filter((x) => !ONLINE.has(x.name))) for (const j of m.jobs ?? []) { await j.run({ cfg: getModule(G, m).config, guildId: G }); await W.settle(); clean(`${m.name} job`); }
  report();
});

const has = (name) => ({ skip: !names.includes(name) && `${name} is not there` });
test('the trap offers to lift a ban', has('honeypot'), async () => {
  saveModule(G, modules.find((m) => m.name === 'honeypot'), true, { trap: LOG, logChannel: TEXT, action: 'ban' });
  const sent = await W.say('free nitro', OTHER, LOG);
  assert.ok(sent.some((c) => c.method === 'PUT' && /bans/.test(c.path)));
  await follow(sent, ADMIN);
  clean('honeypot');
  report();
});

const deleted = (sent) => sent.some((c) => c.method === 'DELETE' && /messages/.test(c.path));
test('the word filter sees through disguises', has('wordfilter'), async () => {
  for (const bad of ['CACA', 'ça c’est çàcà', 'c4c@', 'ca\u200bca', 'big trash   talk']) assert.ok(deleted(await W.say(bad)), bad);
  assert.ok(!deleted(await W.say('cacao is fine')), 'a longer word is not the word');
  assert.ok(!deleted(await W.say('caca', OWNER)), 'staff is exempt');
});

test('the crawl went everywhere', () => {
  const used = new Set([...done].map((k) => k.split(' ')[1].split(':')[0]));
  assert.deepEqual(modules.filter((m) => m.interactions && !ONLINE.has(m.name) && !used.has(m.name)).map((m) => m.name), []);
  if (process.env.SHOW) console.log([...done].map((k) => k.slice(19)).filter((k, n, a) => a.indexOf(k) === n).join('\n'));
});

test('a member cannot decide on a form', has('forms'), async () => {
  const form = modules.find((m) => m.name === 'forms');
  const row = all("SELECT id FROM forms_entries WHERE status = 'open'")[0] ?? all('SELECT id FROM forms_entries')[0];
  assert.ok(row && form, 'the crawl sent a form');
  await W.press({}, { type: 2, custom_id: `forms:decide:${row.id}:accepted` }, OTHER);
  assert.ok(!all('SELECT decided_by FROM forms_entries').some((r) => r.decided_by === OTHER));
});

test('honeypot spares the staff', has('honeypot'), async () => {
  assert.ok(!(await W.say('oops', ADMIN, LOG)).some((c) => /bans/.test(c.path)));
});

test('export and erasure cover the installed modules', has('farm'), async () => {
  const { eraseUser, exportUser } = await import('../server/privacy.js');
  assert.ok(exportUser(USER).data.some((d) => d.module === 'farm'));
  eraseUser(USER);
  const left = exportUser(USER).data.map((d) => d.module);
  assert.ok(left.every((m) => ['moderation', 'antinuke', 'appeals'].includes(m)), `still there: ${left}`);
});

// ---- Bugs that were fixed once and must not come back -------------------------
const mod = (n) => modules.find((m) => m.name === n);
const set = (n, cfg) => saveModule(G, mod(n), true, cfg);
const job = async (n) => { const from = W.calls.length; for (const j of mod(n).jobs) await j.run({ cfg: getModule(G, mod(n)).config, guildId: G }); await W.settle(); return W.calls.slice(from); };
const put = (uid, joined) => { const m = guild.members._add(W.member(uid, [R_MEMBER])); m.joinedTimestamp = joined; return m; };

test('verification never removes people who were here before', has('verification'), async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const kicks = (sent) => sent.filter((c) => c.method === 'DELETE' && /members/.test(c.path)).map((c) => c.path.split('/').pop());
  put(USER, Date.parse('2024-01-01'));
  put(OTHER, Date.parse('2024-01-01'));
  set('verification', { verifiedRoles: [R_VIP], kickAfterHours: 1 });
  assert.deepEqual(kicks(await job('verification')), []);
  const late = '300000000000000009';
  put(late, Date.now() + 1000);
  for (let n = 0; n < 3; n++) { t.mock.timers.tick(30 * 60_000); if (n < 2) assert.deepEqual(kicks(await job('verification')), []); }
  assert.deepEqual(kicks(await job('verification')), [late], 'only the newcomer who did not verify');
  // The bot was off for a day: people who joined meanwhile get their full delay.
  put(late, Date.now() + 1000);
  t.mock.timers.tick(86_400_000);
  assert.deepEqual(kicks(await job('verification')), []);
  guild.members.cache.delete(late);
});

test('automod reads edited messages, but not link previews', has('automod'), async () => {
  set('automod', { words: 'forbidden', spamLimit: 1, warnPublic: false });
  put(USER, 1);
  const make = (content) => { const ch = guild.channels.cache.get(TEXT); const raw = { ...W.messageOf(TEXT, { content }), author: W.user(USER, 'user') }; return ch.messages._add(raw, false); };
  const clean1 = make('hello'), bad = make('a forbidden word');
  assert.ok(deleted(await W.emit('messageUpdate', clean1, bad)));
  assert.ok(!deleted(await W.emit('messageUpdate', bad, bad)), 'the text did not change');
  for (let n = 0; n < 4; n++) assert.ok(!deleted(await W.emit('messageUpdate', clean1, make('fixed a typo'))), 'edits are not spam');
  saveModule(G, mod('automod'), false, {});
});

test('a double click opens one ticket, and numbers are unique', has('tickets'), async () => {
  set('tickets', { maxOpen: 1 });
  const open = { type: 2, custom_id: 'tickets:open:main' };
  const from = W.calls.length;
  await Promise.all([USER, USER, OTHER].map((uid) => W.press({ channel_id: TEXT }, open, uid)));
  await W.settle();
  const names2 = W.calls.slice(from).filter((c) => c.method === 'POST' && /guilds.*channels$/.test(c.path)).map((c) => c.body.name);
  assert.equal(names2.length, 2);
  assert.equal(new Set(names2).size, 2);
});

test('a custom command wins over the one of a module, and the panel says so', has('customcommands'), async () => {
  const { hiddenCommands } = await import('../server/modules/index.js');
  set('customcommands', { commands: [{ key: 'aa1', name: 'activity', description: 'Mine', response: 'my own answer' }] });
  assert.deepEqual(hiddenCommands(G).filter((h) => h.name === 'activity'), [{ name: 'activity', module: 'activity', by: 'customcommands' }]);
  const sent = await W.command({ name: 'activity', options: [] }, null, USER);
  assert.match(JSON.stringify(sent), /my own answer/);
  set('customcommands', CONFIG.customcommands);
});

test('a birthday is announced once a year', has('birthdays'), async () => {
  set('birthdays', { channel: LOG, utcOffset: 0 });
  put(USER, 1);
  const d = new Date();
  const day = async () => {
    await W.press({}, { type: 2, custom_id: 'birthdays:set' }, USER);
    const { calls } = W;
    const form = calls.findLast((c) => c.body?.type === 9).body.data;
    for (const [n, v] of [String(d.getUTCDate()), String(d.getUTCMonth() + 1)].entries()) { const r = form.components[n]; (r.component ?? r.components[0]).testValue = v; }
    return W.submit(form, USER);
  };
  const wishes = (sent) => sent.filter((c) => c.method === 'POST' && c.path === `/channels/${LOG}/messages`).length;
  await day();
  assert.equal(wishes(await job('birthdays')), 1);
  await day();
  assert.equal(wishes(await job('birthdays')), 0, 'saved again');
  await W.press({}, { type: 2, custom_id: 'birthdays:remove' }, USER);
  await day();
  assert.equal(wishes(await job('birthdays')), 0, 'removed and saved again');
});

test('the starboard takes a server emoji', has('starboard'), async () => {
  set('starboard', { channel: LOG, emoji: '<:gold:123456789012345678>', threshold: 1 });
  const msg = guild.channels.cache.get(TEXT).messages._add({ ...W.messageOf(TEXT, { content: 'nice' }), author: W.user(USER, 'user') });
  const react = (emoji) => W.emit('messageReactionAdd', { emoji, count: 1, partial: false, message: msg });
  const posted = (sent) => sent.some((c) => c.method === 'POST' && c.path === `/channels/${LOG}/messages`);
  assert.ok(!posted(await react({ name: 'gold', id: '999999999999999999' })), 'another emoji with the same name');
  assert.ok(posted(await react({ name: 'gold', id: '123456789012345678' })));
});

// { en: '…' } in a ready-made setting is a sentence, as the panel reads it.
const said = (v, text = {}) => (Array.isArray(v) ? v.map((x) => said(x, text)) : v && typeof v === 'object' ? (typeof v.en === 'string' ? text[v.en] || v.en : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, said(x, text)]))) : v);
test('previews show messages Discord accepts, and send nothing', async () => {
  const { previewModule, withLimits } = await import('../server/module-form.js');
  let shown = 0;
  for (const m of modules) {
    const from = W.calls.length;
    for (const cfg of [CONFIG[m.name] ?? {}, ...(m.presets ?? []).map((p) => said(p.config))]) {
      const { messages } = await previewModule(G, m, { ...m.schema.parse({}), ...cfg }, USER);
      for (const p of messages) { if (p.note) { assert.ok(!/undefined|is not a function|Cannot read/.test(p.note), `${m.name}: ${p.note}`); continue; } W.checkMessage({ ...p, flags: p.components.some((c) => c.type > 1) ? 32768 : 0 }, `${m.name} preview`); shown++; }
    }
    assert.equal(W.calls.length, from, `${m.name}: the preview called Discord`);
    withLimits(m.fields, m.schema);
  }
  assert.ok(shown > 20, `${shown} previews`);
  const tickets = modules.find((m) => m.name === 'tickets');
  if (tickets) {
    const f = Object.fromEntries(withLimits(tickets.fields, tickets.schema).filter((x) => x.key).map((x) => [x.key, x]));
    assert.deepEqual([f.maxOpen.min, f.maxOpen.max, f.panelTitle.maxLength, f.types.fields.find((x) => x.key === 'label').maxLength], [1, 10, 100, 80]);
  }
});

// ---- 1.9 ------------------------------------------------------------------------
const option = (name, type, value) => ({ name, type, value });
const slash = (name, options, uid = ADMIN, extra = {}) => W.rawCommand({ name, type: 1, options, ...extra }, uid);
const textOf = (sent) => JSON.stringify(sent.map((c) => c.body));

test('durations are read the way people write them', async () => {
  const { parseDuration, durationText } = await import('../server/duration.js');
  assert.deepEqual(['10', '90s', '1h', '1h30', '1h30m', '2d', '2 j', '1w', 'soon', '', '5x', '1h banana'].map((t) => parseDuration(t)), [600, 90, 3600, 5400, 5400, 172800, 172800, 604800, null, null, null, null]);
  assert.equal(durationText(5400), '1 h 30 min');
});

test('moderation: timeout, automatic sanction, lock and temporary ban', async () => {
  const { all: rows, run } = await import('../server/db.js');
  put(USER, 1);
  set('moderation', { logChannel: LOG, steps: [{ key: 'aa1', count: 2, action: 'timeout', minutes: 90 }] });
  run('DELETE FROM mod_actions');
  const patched = (sent) => sent.find((c) => c.method === 'PATCH' && c.path.endsWith(`/members/${USER}`) && c.body.communication_disabled_until);
  const t = patched(await slash('timeout', [option('user', 6, USER), option('duration', 3, '1h30')]));
  assert.ok(Math.abs(Date.parse(t.body.communication_disabled_until) - Date.now() - 5_400_000) < 5000);
  assert.ok(!patched(await slash('timeout', [option('user', 6, USER), option('duration', 3, '29d')])), 'more than 28 days');
  assert.ok(!patched(await slash('warn', [option('user', 6, USER), option('reason', 3, 'one')])));
  assert.ok(patched(await slash('warn', [option('user', 6, USER), option('reason', 3, 'two')])), 'the second warning');
  assert.deepEqual(rows('SELECT action FROM mod_actions ORDER BY id').map((r) => r.action), ['timeout', 'warn', 'warn', 'timeout']);
  // Same level or above: refused.
  assert.ok(!(await slash('timeout', [option('user', 6, OWNER), option('duration', 3, '1h')])).some((c) => c.method === 'PATCH' && /members/.test(c.path)));

  const puts = (sent) => sent.filter((c) => c.method === 'PUT' && c.path === `/channels/${TEXT}/permissions/${G}`).map((c) => c.body);
  assert.equal(BigInt(puts(await slash('lock', []))[0].deny) & 2048n, 2048n);
  assert.equal(rows('SELECT * FROM channel_locks').length, 1);
  const open = puts(await slash('unlock', []))[0];
  assert.equal(BigInt(open.deny) & 2048n, 0n);
  assert.equal(rows('SELECT * FROM channel_locks').length, 0);

  await slash('ban', [option('user', 6, OTHER), option('duration', 3, '1d')]);
  assert.equal(rows('SELECT * FROM temp_bans').length, 1);
  const unbans = (sent) => sent.filter((c) => c.method === 'DELETE' && /bans/.test(c.path)).length;
  assert.equal(unbans(await job('moderation')), 0, 'too early');
  run('UPDATE temp_bans SET until = 1');
  assert.equal(unbans(await job('moderation')), 1);
  assert.equal(rows('SELECT * FROM temp_bans').length, 0);
});

test('private answers are in the language of the reader, channels in the one of the site', async () => {
  const { savePrefs } = await import('../server/members.js');
  const list = async (locale) => textOf(await slash('warnings', [option('user', 6, OWNER)], ADMIN, { locale }));
  assert.match(await list('fr'), /Dossier vierge/);
  assert.match(await list('en-US'), /Clean record/);
  assert.match(await list('fi'), /Clean record/, 'a language we do not have: the one of the site');
  savePrefs(ADMIN, { locale: 'fr' });
  assert.match(await list('en-US'), /Dossier vierge/, 'the choice made in /settings');
  const log = (await slash('note', [option('user', 6, USER), option('text', 3, 'x')], ADMIN, { locale: 'fr' })).find((c) => c.path === `/channels/${LOG}/messages`);
  assert.match(JSON.stringify(log.body), /Staff note/);
  savePrefs(ADMIN, { locale: null });
});

test('simple text removes the bars, never the numbers', async () => {
  const { v2 } = await import('../server/v2.js');
  const { inLocale } = await import('../server/i18n.js');
  assert.equal(v2.bar(5, 10, { size: 4 }), '▰▰▱▱\n');
  assert.equal(inLocale('en', () => v2.bar(5, 10), true), '');
  assert.equal(v2.bar(0, 0, { size: 2, after: '' }), '▱▱');
});

test('away messages and reports', async () => {
  const { run } = await import('../server/db.js');
  set('essentials', { reportChannel: LOG });
  await slash('afk', [option('reason', 3, 'lunch')], USER);
  const mention = await W.say(`<@${USER}> are you there?`, OTHER, TEXT, [USER]);
  assert.match(textOf(mention), /lunch/);
  assert.ok(!/lunch/.test(textOf(await W.say(`<@${USER}> hello?`, OTHER, TEXT, [USER]))), 'said once a minute');
  run('UPDATE afk SET since = 1');
  assert.match(textOf(await W.say('back')), /Welcome back/);
  const form = (await slash('report', [option('user', 6, OTHER)], USER)).find((c) => c.body?.type === 9).body.data;
  const sent = await W.submit(form, USER, 'they were rude');
  const card = sent.find((c) => c.path === `/channels/${LOG}/messages`);
  assert.match(JSON.stringify(card.body), /they were rude/);
  assert.equal((await W.press({ components: card.body.components, flags: 32768, channel_id: LOG }, { type: 2, custom_id: 'essentials:handled' }, USER)).some((c) => c.body?.type === 7), false, 'a member cannot close a report');
});

test('forms: every kind of question, old settings included', has('forms'), async () => {
  const forms = mod('forms');
  const old = forms.schema.parse({ forms: [{ key: 'aa1', name: 'Old', questions: '*Name\n*>Why us?\nOptional' }] }).forms[0].questions;
  assert.deepEqual(old.map((q) => [q.label, q.type, q.required]), [['Name', 'short', true], ['Why us?', 'long', true], ['Optional', 'short', false]]);
  const q = (key, type, options = '') => ({ key, label: `Q ${key}`, type, options, required: true, help: '' });
  set('forms', { forms: [{ key: 'bb2', name: 'New', reviewChannel: LOG, reviewerRoles: [R_ADMIN], cooldownHours: 0, questions: [q('q1', 'choice', 'Red\nBlue'), q('q2', 'choices', 'A\nB\nC'), q('q3', 'yesno'), q('q4', 'user'), q('q5', 'choice', 'only one')] }] });
  const form = (await W.press({}, { type: 2, custom_id: 'forms:open:bb2' }, OTHER)).find((c) => c.body?.type === 9).body.data;
  assert.deepEqual(form.components.map((c) => c.component.type), [21, 22, 23, 5, 4], 'one choice is not a choice: it becomes a text');
  const card = (await W.submit(form, OTHER, 'typed')).find((c) => c.path === `/channels/${LOG}/messages`);
  for (const a of ['Red', '✅ Yes', `<@${USER}>`, 'typed']) assert.ok(JSON.stringify(card.body).includes(a), a);
});

test('a ticket can be a private thread', has('tickets'), async () => {
  const { run } = await import('../server/db.js');
  run('UPDATE tickets SET closed = 1');
  set('tickets', { where: 'thread' });
  const sent = await W.press({ channel_id: TEXT }, { type: 2, custom_id: 'tickets:open:main' }, USER);
  assert.equal(sent.find((c) => c.path === `/channels/${TEXT}/threads`).body.type, 12);
  assert.ok(!sent.some((c) => /guilds.*channels$/.test(c.path)));
  assert.ok(sent.some((c) => /thread-members/.test(c.path) && c.path.endsWith(USER)));
});

test('Discord polls and AutoMod rules', has('automodrules'), async () => {
  set('polls', { style: 'native', maxChoices: 2 });
  const poll = (await slash('poll', [option('question', 3, 'Tea?'), option('answers', 3, 'Yes | No'), option('duration', 3, '2d')])).find((c) => c.body?.poll).body.poll;
  assert.deepEqual([poll.question.text, poll.answers.map((a) => a.poll_media.text), poll.duration, poll.allow_multiselect], ['Tea?', ['Yes', 'No'], 48, true]);
  const m = mod('automodrules');
  W.rules.length = 0;
  const mine = { id: '1', guild_id: G, name: 'Mine', trigger_type: 1, trigger_metadata: {}, actions: [], exempt_roles: [], exempt_channels: [], creator_id: OWNER, event_type: 1, enabled: true };
  W.rules.push(mine);
  set('automodrules', { words: 'bad\nworse' });
  await runAction(G, m, 'apply');
  assert.equal(W.rules.length, 5);
  await runAction(G, m, 'apply');
  assert.equal(W.rules.length, 5, 'updated, not doubled');
  set('automodrules', { slurs: false, sexual: false, spam: false, mentionLimit: 0, blockInvites: false });
  await runAction(G, m, 'apply');
  assert.deepEqual(W.rules.map((r) => r.name), ['Mine'], 'only our own rules go');
});

test('events start at the right time, in summer and in winter', has('events'), async () => {
  set('events', { timezone: 'America/Toronto', channel: LOG });
  const year = new Date().getUTCFullYear() + 1;
  const start = async (date) => (await runAction(G, mod('events'), 'create', { name: 'Party', date, time: '20:00', place: 'Here', repeat: 'weekly' }), W.calls.findLast((c) => /scheduled-events$/.test(c.path) && c.method === 'POST').body);
  assert.match((await start(`${year}-01-15`)).scheduled_start_time, /T01:00:00/);
  assert.match((await start(`${year}-07-15`)).scheduled_start_time, /T00:00:00/);
  await assert.rejects(runAction(G, mod('events'), 'create', { name: 'Party', date: `${year}-02-31`, time: '20:00', place: 'x' }));
  await assert.rejects(runAction(G, mod('events'), 'create', { name: 'Party', date: '2020-01-01', time: '20:00', place: 'x' }));
});

test('a deleted role is announced, with the backup that has it', has('rolebackup'), async () => {
  const { run } = await import('../server/db.js');
  run('DELETE FROM rolebackup');
  const gone = { id: '999', name: 'Old *guard*', managed: false, guild };
  set('rolebackup', { alertChannel: LOG });
  const alert = async () => (await W.emit('roleDelete', gone)).find((c) => c.path === `/channels/${LOG}/messages` && /Role deleted/.test(c.body.content))?.body.content;
  assert.match(await alert(), /Old guard[\s\S]*No backup/);
  run('INSERT INTO rolebackup (id, guild_id, created_at, auto, roles) VALUES (7, ?, 1, 1, ?)', G, JSON.stringify([{ id: '999', name: 'Old' }]));
  run('INSERT INTO rolebackup_members (backup_id, guild_id, user_id, roles) VALUES (7, ?, ?, ?)', G, USER, '["999"]');
  assert.match(await alert(), /#7 has it, with 1 members/);
  set('rolebackup', {});
  assert.equal(await alert(), undefined);
});

test('an invite never gives a staff role', has('invites'), async () => {
  set('invites', {});
  await assert.rejects(runAction(G, mod('invites'), 'create', { channelId: TEXT, roles: [R_ADMIN], days: 7, uses: 0 }), /staff permissions/);
});

test('modules of the store speak every language, with the same variables', { skip: !names.length }, () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(' ');
  for (const n of names) {
    const own = JSON.parse(readFileSync(join(SOURCE, n, 'locales.json'), 'utf8'));
    const { title } = JSON.parse(readFileSync(join(SOURCE, n, 'module.json'), 'utf8'));
    for (const c of languages.keys()) {
      if (c === 'en' || c === 'fr') continue;
      if (!own[c]?.[title.en]) problems.push(`${n}: no name in ${c}`);
      for (const [en, said] of Object.entries(own[c] ?? {})) if (holes(en) !== holes(said)) problems.push(`${n} in ${c}: ${en} -> ${said}`);
    }
  }
  report();
});

test('ready-made texts fit their field, in every language', async () => {
  const { withLimits } = await import('../server/module-form.js');
  for (const l of languages.values()) {
    for (const m of modules) {
      inLocale(l.code, () => assert.ok(m.schema.safeParse({}).success, `${m.name}: default settings in ${l.code}`));
      for (const p of m.presets ?? []) assert.ok(m.schema.safeParse({ ...m.schema.parse({}), ...said(p.config, l.text) }).success, `${m.name}: ${p.key} in ${l.code}`);
      for (const f of withLimits(m.fields ?? [], m.schema)) for (const s of f.suggest ?? []) assert.ok(said(s, l.text).length <= (f.maxLength ?? Infinity), `${m.name}.${f.key} in ${l.code}: "${said(s, l.text).slice(0, 40)}" is too long`);
    }
  }
});
