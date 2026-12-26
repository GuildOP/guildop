import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { config } from './config.js';
import { restartBot } from './bot.js';
import { catalog, install, installedOnDisk, installedVersion, newer } from './installer.js';
import { MODULES_DIR, loadErrors } from './installed.js';

// Versions that did not start here: not tried again before the next restart of GuildOP.
const refused = new Set();

// Brings the installed modules to the version of the store, then restarts the bot side once. A module that does not
// load any more goes back to the version it had. Returns the names that were updated.
export async function updateModules(fetchModule = install) {
  const onDisk = new Set(installedOnDisk());
  const due = (await catalog()).filter((m) => onDisk.has(m.name) && newer(m.version, installedVersion(m.name)) && !refused.has(`${m.name}@${m.version}`));
  if (!due.length) return [];
  const before = mkdtempSync(join(tmpdir(), 'guildop-before-'));
  const putBack = (m) => {
    rmSync(join(MODULES_DIR, m.name), { recursive: true, force: true });
    cpSync(join(before, m.name), join(MODULES_DIR, m.name), { recursive: true });
  };
  try {
    const wasBroken = new Set(loadErrors.map((e) => e.name));
    let done = [];
    for (const m of due) {
      cpSync(join(MODULES_DIR, m.name), join(before, m.name), { recursive: true });
      // A download that fails is only a bad moment: the same version is tried again next time.
      try { await fetchModule(m.name); done.push(m); } catch (e) { putBack(m); console.error(`Module "${m.name}" not updated: ${e.message}`); }
    }
    if (!done.length) return [];
    await restartBot();
    const failed = done.filter((m) => !wasBroken.has(m.name) && loadErrors.some((e) => e.name === m.name));
    if (failed.length) {
      for (const m of failed) { putBack(m); refused.add(`${m.name}@${m.version}`); }
      console.error(`Modules put back to their previous version: ${failed.map((m) => m.name).join(', ')}`);
      await restartBot();
      done = done.filter((m) => !failed.includes(m));
    }
    if (done.length) console.log(`Modules updated: ${done.map((m) => `${m.name} ${m.version}`).join(', ')}`);
    return done.map((m) => m.name);
  } finally {
    rmSync(before, { recursive: true, force: true });
  }
}

export function startAutoUpdate() {
  if (!config.autoUpdate) return;
  const go = () => updateModules().catch((e) => console.error('module updates:', e.message));
  setTimeout(go, 5 * 60_000).unref();
  setInterval(go, 3600_000).unref();
}
