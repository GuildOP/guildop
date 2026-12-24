import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config.js';

// Module settings of type "secret" (API keys, passwords) are encrypted in the database with a key that lives
// in its own file, so a leaked database backup does not leak them. The panel only ever sees MASK.
export const MASK = '••••••••';
const PREFIX = 'enc:v1:';
const file = join(config.dataDir, 'secret.key');
let key = null;

function theKey() {
  if (key) return key;
  if (!existsSync(file)) writeFileSync(file, randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' });
  key = Buffer.from(readFileSync(file, 'utf8').trim(), 'hex');
  if (key.length !== 32) throw new Error(`${file} is damaged`);
  return key;
}

export function seal(plain) {
  if (!plain) return '';
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', theKey(), iv);
  const data = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return PREFIX + Buffer.concat([iv, c.getAuthTag(), data]).toString('base64');
}

// A value that cannot be opened (key file lost, database moved) reads as empty: the admin types it again.
export function open(stored) {
  if (typeof stored !== 'string' || !stored.startsWith(PREFIX)) return stored ?? '';
  try {
    const raw = Buffer.from(stored.slice(PREFIX.length), 'base64');
    const d = createDecipheriv('aes-256-gcm', theKey(), raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8');
  } catch {
    console.warn('A stored module secret could not be decrypted. Type it again in Admin, Modules.');
    return '';
  }
}

const keysOf = (mod) => (mod.fields ?? []).filter((f) => f.type === 'secret').map((f) => f.key);
const map = (mod, cfg, fn) => {
  const keys = keysOf(mod);
  if (!keys.length) return cfg;
  const out = { ...cfg };
  for (const k of keys) if (k in out) out[k] = fn(out[k], k);
  return out;
};
export const sealConfig = (mod, cfg) => map(mod, cfg, seal);
export const openConfig = (mod, cfg) => map(mod, cfg, open);
export const maskConfig = (mod, cfg) => map(mod, cfg, (v) => (v ? MASK : ''));
// The panel sends the mask back when the admin did not touch the field: keep what we have.
export const unmaskConfig = (mod, cfg, current) => map(mod, cfg, (v, k) => (v === MASK ? current[k] : v));
