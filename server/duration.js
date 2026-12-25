import { tr } from './i18n.js';

// "90s", "10m", "1h30m", "2d", "1w" -> seconds. A number alone is in `unit`. Null when it is not a length of time.
const UNITS = { s: 1, m: 60, min: 60, h: 3600, d: 86400, j: 86400, w: 604800, sem: 604800 };
export function parseDuration(text, unit = 'm') {
  const clean = String(text ?? '').toLowerCase().replace(/\s+/g, '');
  if (/^\d+$/.test(clean)) return Number(clean) * UNITS[unit];
  // "1h30" is how people write it: the last number takes the unit under the one before.
  const whole = clean.replace(/^(.*h)(\d{1,2})$/, '$1$2m');
  const parts = [...whole.matchAll(/(\d+)(min|sem|[smhdjw])/g)];
  if (!parts.length || parts.map((p) => p[0]).join('') !== whole) return null;
  return parts.reduce((sum, [, n, u]) => sum + Number(n) * UNITS[u], 0);
}

export function durationText(seconds) {
  const names = [[86400, tr({ en: 'd', fr: 'j' })], [3600, 'h'], [60, 'min'], [1, 's']];
  const out = [];
  let rest = Math.round(seconds);
  for (const [size, name] of names) { const n = Math.floor(rest / size); if (n && out.length < 2) out.push(`${n} ${name}`); rest %= size; }
  return out.join(' ') || '0 s';
}

// For the autocomplete of a duration option: what was typed when it is valid, then common choices.
export const suggestDurations = (typed, common) => {
  const own = parseDuration(typed);
  const list = [...(own ? [typed] : []), ...common].map((v) => ({ name: durationText(parseDuration(v)), value: v }));
  return list.filter((x, n) => list.findIndex((y) => y.name === x.name) === n).slice(0, 10);
};
