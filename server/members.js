import { get, run } from './db.js';

// What members chose with /settings. Read on every answer, so it stays in memory.
const cache = new Map();
const none = { locale: null, simple: 0 };
export function prefsOf(userId) {
  let p = cache.get(userId);
  if (!p) {
    if (cache.size > 5000) cache.clear();
    cache.set(userId, (p = get('SELECT locale, simple FROM member_prefs WHERE user_id = ?', userId) ?? none));
  }
  return p;
}
export function savePrefs(userId, patch) {
  const p = { ...prefsOf(userId), ...patch };
  run('INSERT INTO member_prefs (user_id, locale, simple) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET locale = excluded.locale, simple = excluded.simple', userId, p.locale, p.simple ? 1 : 0);
  cache.set(userId, p);
  return p;
}
export const forgetPrefs = (userId) => cache.delete(userId);
