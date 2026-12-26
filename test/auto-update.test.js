// Modules that update themselves, on the pretend Discord of world.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const store = mkdtempSync(join(tmpdir(), 'guildop-store-'));
process.env.MODULES_SOURCE = store;
const put = (root, name, version, code = 'export default () => ({});') => {
  mkdirSync(join(root, name), { recursive: true });
  const manifest = { name, version, api: 1, title: { en: name }, description: { en: name } };
  writeFileSync(join(root, name, 'module.json'), JSON.stringify(manifest));
  writeFileSync(join(root, name, 'index.js'), code);
  return manifest;
};
writeFileSync(join(store, 'index.json'), JSON.stringify([put(store, 'good', '1.1.0'), put(store, 'bad', '2.0.0', 'export default () => { throw new Error("broken"); };'), put(store, 'ahead', '1.0.0'), put(store, 'absent', '1.0.0')]));

const W = await import('./world.js');
const { MODULES_DIR, loadInstalledModules } = await import('../server/installed.js');
const { modules } = await import('../server/modules/index.js');
const { installedOnDisk } = await import('../server/installer.js');
const { updateModules } = await import('../server/auto-update.js');
put(MODULES_DIR, 'good', '1.0.0'); put(MODULES_DIR, 'bad', '1.0.0'); put(MODULES_DIR, 'ahead', '1.2.0');
await loadInstalledModules();
W.build();
const running = () => Object.fromEntries(modules.filter((m) => m.installed).map((m) => [m.name, m.version]));

test('modules follow the store, and one that no longer loads goes back', async () => {
  const { error, warn, log } = console; console.error = console.warn = console.log = () => {};
  try {
    // A failed download changes nothing, and is tried again.
    assert.deepEqual(await updateModules(async () => { throw new Error('offline'); }), []);
    assert.deepEqual(running(), { good: '1.0.0', bad: '1.0.0', ahead: '1.2.0' });
    assert.deepEqual(await updateModules(), ['good']);
    assert.deepEqual(running(), { good: '1.1.0', bad: '1.0.0', ahead: '1.2.0' });
    assert.equal(installedOnDisk().includes('absent'), false);
    assert.deepEqual(await updateModules(), [], 'the broken version is not tried again');
  } finally { Object.assign(console, { error, warn, log }); }
});

test('/api/health: the site answers, the bot is not connected', async () => {
  const { buildApp } = await import('../server/http.js');
  const app = await buildApp();
  const r = await app.inject('/api/health');
  assert.deepEqual([r.statusCode, r.json().bot, /^\d+\.\d+\.\d+$/.test(r.json().version)], [503, false, true]);
  await app.close();
});
