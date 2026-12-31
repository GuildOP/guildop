// The language of the bot, picked in the dashboard, with every module of the store.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from './world.js';

const SOURCE = resolve(process.env.MODULES_REPO ?? join(import.meta.dirname, '../../guildop-modules'));
const names = existsSync(SOURCE) ? readdirSync(SOURCE).filter((d) => existsSync(join(SOURCE, d, 'module.json'))) : [];
const { MODULES_DIR, loadInstalledModules } = await import('../server/installed.js');
const { attachModules, findModule, getModule, modules, runAction, saveModule } = await import('../server/modules/index.js');
const { localize } = await import('../server/i18n.js');
const { languages } = await import('../server/locales.js');
const { saveSettings } = await import('../server/bot-language.js');
const { saveSiteSettings } = await import('../server/settings.js');
const { run } = await import('../server/db.js');
mkdirSync(MODULES_DIR, { recursive: true });
for (const n of names) cpSync(join(SOURCE, n), join(MODULES_DIR, n), { recursive: true });
await loadInstalledModules();
W.build();
attachModules();
saveModule(W.G, findModule('essentials'), true, {});
const { G, TEXT, USER } = W;
const skip = !names.length && 'guildop-modules is not next to this repository';
const usualCommands = () => modules.flatMap((m) => [...(m.commands ?? []), ...(m.name === 'essentials' ? m.dynamicCommands(getModule(G, m).config) : [])]).map((c) => c.data.toJSON());
const commands = () => usualCommands().map(localize);
const strings = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);
const fr = (en) => languages.get('fr').text[en];

test('saved texts and posted panels follow, what the owner wrote stays', { skip }, async () => {
  const tickets = findModule('tickets');
  const preset = structuredClone(tickets.presets.find((p) => p.key === 'support').config);
  saveModule(G, tickets, true, { ...tickets.schema.parse({}), ...preset, panelText: 'Yo, open a ticket at my place', nameTemplate: 'ticket' });
  await runAction(G, tickets, 'panel', { channelId: TEXT });
  const from = W.calls.length;
  await saveSettings({ botLocale: 'fr' });

  const { config, enabled } = getModule(G, findModule('tickets'));
  assert.equal(enabled, true);
  assert.equal(config.types[0].label, fr('Help'));
  assert.notEqual(config.types[0].label, 'Help');
  assert.equal(config.types[0].questions[0].label, fr('What is going on?'));
  assert.deepEqual(config.types[1].questions.map((q) => q.label), fr('What happened?\nHow can we see it too?').split('\n'));
  assert.equal(config.buttonLabel, fr('Open a ticket'));
  assert.equal(config.panelText, 'Yo, open a ticket at my place');
  assert.equal(config.nameTemplate, 'ticket');
  const sent = W.calls.slice(from).filter((c) => /\/messages/.test(c.path));
  assert.deepEqual(sent.map((c) => c.method), ['PATCH'], 'the panel is edited, nothing new is posted');
  assert.ok(strings(sent[0].body).includes(fr('Help')));

  // And back: nothing is lost on the way.
  await saveSettings({ botLocale: 'de' });
  await saveSettings({ botLocale: '' });
  assert.equal(getModule(G, findModule('tickets')).config.types[0].label, 'Help');
  assert.equal(getModule(G, findModule('tickets')).config.buttonLabel, 'Open a ticket');
});

test('answers: the Discord of each person, or one language for everyone', async () => {
  const ask = async () => strings((await W.rawCommand({ name: 'settings', type: 1, options: [], locale: 'de' }, USER)).map((c) => c.body)).join('\n');
  const has = (text, code) => text.includes(languages.get(code).text['Your settings']);
  await saveSettings({ botLocale: 'fr', botOnly: false });
  assert.ok(has(await ask(), 'de'));
  await saveSettings({ botOnly: true });
  assert.ok(has(await ask(), 'fr'));
  run("INSERT INTO member_prefs (user_id, locale, simple) VALUES (?, 'es', 0)", USER);
  (await import('../server/members.js')).forgetPrefs(USER);
  assert.ok(has(await ask(), 'es'), 'what they picked themselves wins');
});

test('commands: one language for everyone, still found by their usual name, never twice the same', async () => {
  const usual = usualCommands();
  const SLASH = /^[-_'\p{L}\p{N}\p{sc=Deva}\p{sc=Thai}]{1,32}$/u;
  for (const code of languages.keys()) {
    saveSiteSettings({ botLocale: code, botOnly: true });
    const list = commands();
    assert.deepEqual(list.map((c) => c.name), usual.map((c) => c.name));
    const shown = list.map((c) => `${c.type ?? 1}:${c.name_localizations?.['en-US'] ?? c.name}`);
    assert.deepEqual(shown.filter((x, n) => shown.indexOf(x) !== n), [], code);
    for (const c of list) {
      assert.ok(!JSON.stringify(c).includes('description_localizations'), `${code} /${c.name}`);
      if ((c.type ?? 1) === 1) assert.match(c.name_localizations?.['en-US'] ?? c.name, SLASH);
      if (c.description) assert.ok(c.description.length <= 100);
    }
    const help = list.find((c) => c.name === 'help');
    assert.equal(help.name_localizations?.ja ?? 'help', languages.get(code).commands.help || 'help');
    if (code !== 'en') assert.equal(help.description, languages.get(code).text[usual.find((c) => c.name === 'help').description]);
  }
  saveSiteSettings({ botLocale: '', botOnly: false });
  assert.equal(commands().find((c) => c.name === 'help').name_localizations.fr, languages.get('fr').commands.help);
});
