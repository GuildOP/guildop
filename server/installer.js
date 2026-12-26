import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { MODULES_DIR, API_VERSION, readManifest } from './installed.js';

// Official modules come from this repository only. MODULES_SOURCE can point to a local checkout (development).
const REPO = 'GuildOP/guildop-modules';
const BRANCH = 'main';
const NAME = /^[a-z0-9][a-z0-9-]{1,29}$/;
const CACHE_MS = 10 * 60_000;
let cache = null;

export const validName = (n) => NAME.test(n);

export async function catalog() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.items;
  let items;
  if (process.env.MODULES_SOURCE) {
    items = JSON.parse(readFileSync(join(process.env.MODULES_SOURCE, 'index.json'), 'utf8'));
  } else {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/index.json`, { signal: AbortSignal.timeout(10_000) });
    if (!r.ok) throw new Error(`catalog ${r.status}`);
    items = await r.json();
  }
  cache = { at: Date.now(), items: items.filter((m) => validName(m.name) && m.api === API_VERSION) };
  return cache.items;
}

// Downloads one module folder into data/modules/<name>. It runs after the next restart.
export async function install(name) {
  if (!validName(name)) throw new Error('bad name');
  if (!(await catalog()).some((m) => m.name === name)) throw new Error('not in the official catalog');
  const tmp = mkdtempSync(join(tmpdir(), 'guildop-'));
  try {
    let src;
    if (process.env.MODULES_SOURCE) {
      src = join(process.env.MODULES_SOURCE, name);
    } else {
      const r = await fetch(`https://codeload.github.com/${REPO}/tar.gz/refs/heads/${BRANCH}`, { signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new Error(`download ${r.status}`);
      const archive = join(tmp, 'm.tar.gz');
      writeFileSync(archive, Buffer.from(await r.arrayBuffer()));
      execFileSync('tar', ['-xzf', archive, '-C', tmp, '--strip-components=1', `guildop-modules-${BRANCH}/${name}`], { stdio: 'ignore' });
      src = join(tmp, name);
    }
    const manifest = readManifest(src);
    if (manifest.name !== name || manifest.api !== API_VERSION) throw new Error('invalid module');
    mkdirSync(MODULES_DIR, { recursive: true });
    const dest = join(MODULES_DIR, name);
    rmSync(dest, { recursive: true, force: true });
    cpSync(src, dest, { recursive: true, dereference: false });
    return manifest;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// Removes the code. The module's data stays in the database, so installing again brings it back.
export function uninstall(name) {
  if (!validName(name)) throw new Error('bad name');
  rmSync(join(MODULES_DIR, name), { recursive: true, force: true });
}

// Whether version a comes after b. A module on disk can be ahead of the store: an update must never take it back.
export function newer(a, b) {
  const [x, y] = [a, b].map((v) => String(v ?? '').split('.').map((n) => parseInt(n, 10) || 0));
  for (let n = 0; n < 3; n++) if ((x[n] ?? 0) !== (y[n] ?? 0)) return (x[n] ?? 0) > (y[n] ?? 0);
  return false;
}
export const installedVersion = (name) => { try { return readManifest(join(MODULES_DIR, name)).version; } catch { return null; } };
export const installedOnDisk = () =>
  existsSync(MODULES_DIR) ? readdirSync(MODULES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
