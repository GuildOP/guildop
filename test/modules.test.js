// Every module, built in and installed, on the pretend Discord of world.js: does it load, are its settings coherent,
// and does every command, button, menu and form answer? Needs the guildop-modules repository next to this one.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from './world.js';

const SOURCE = resolve(process.env.MODULES_REPO ?? join(import.meta.dirname, '../../guildop-modules'));
const names = existsSync(SOURCE) ? readdirSync(SOURCE).filter((d) => existsSync(join(SOURCE, d, 'module.json'))) : [];
const { MODULES_DIR, loadErrors, loadInstalledModules } = await import('../server/installed.js');
const { attachModules, modules, runAction, saveModule, getModule } = await import('../server/modules/index.js');
const { all } = await import('../server/db.js');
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
test('settings, fields and commands are coherent', () => {
  const seen = new Set();
  for (const m of modules) {
    const cfg = m.schema.parse({});
    const check = (fields, sample, path) => {
      for (const f of fields) {
        assert.ok(TYPES.has(f.type), `${path}: type ${f.type}`);
        if (f.type !== 'group' && sample) assert.ok(f.key in sample, `${path}.${f.key} is not in the settings`);
        if (f.type !== 'list' || f.label) assert.ok(f.label?.en && f.label?.fr, `${path}.${f.key} has no label`);
        if (f.type === 'select') for (const o of f.options ?? []) assert.ok(o.label?.en && o.label?.fr, `${path}.${f.key} option`);
        if (f.type === 'list') check(f.fields, f.blank, `${path}.${f.key}`);
      }
    };
    check(m.fields ?? [], cfg, m.name);
    const known = new Set((m.fields ?? []).map((f) => f.key));
    if (m.installed) for (const k of Object.keys(cfg)) assert.ok(known.has(k), `${m.name}.${k} cannot be set from the panel`);
    for (const c of m.commands ?? []) {
      const json = c.data.toJSON();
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
    if (/callback$/.test(c.path) && b.type === 9) { await follow(await W.submit(b.data, uid), uid, depth + 1); clean(`form ${b.data.custom_id}`); continue; }
    const components = b.components ?? b.data?.components;
    if (!components) continue;
    const found = [];
    const walk = (x) => { if (x.custom_id && !x.disabled) found.push(x); (x.components ?? []).forEach(walk); if (x.accessory) walk(x.accessory); };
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
