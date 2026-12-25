import { all, get, run } from './db.js';
import { LOCALES } from './locales.js';
import { siteSettings } from './settings.js';

// What the owner wrote for the site, in other languages. The usual row (settings, page, post) is in the language of
// the site; a translation holds the same fields for one more language, and an empty field shows the usual text.
export const FIELDS = {
  site: ['tagline', 'description', 'homeBody', 'inviteLabel', 'footer', 'newsName', 'staffName'],
  page: ['title', 'body'],
  post: ['title', 'excerpt', 'body'],
};

export const translationsOf = (kind, ref) => Object.fromEntries(all('SELECT locale, data FROM translations WHERE kind = ? AND ref = ?', kind, String(ref)).map((r) => [r.locale, JSON.parse(r.data)]));

// The languages this content can be read in, the one of the site first.
export function localesOf(kind, ref) {
  const main = siteSettings().locale;
  return [main, ...all('SELECT locale FROM translations WHERE kind = ? AND ref = ? ORDER BY locale', kind, String(ref)).map((r) => r.locale).filter((l) => l !== main && LOCALES.includes(l))];
}

export function saveTranslation(kind, ref, locale, data) {
  const kept = Object.fromEntries(FIELDS[kind].map((k) => [k, data[k]]).filter(([, v]) => v));
  if (!Object.keys(kept).length) run('DELETE FROM translations WHERE kind = ? AND ref = ? AND locale = ?', kind, String(ref), locale);
  else run('INSERT INTO translations (kind, ref, locale, data) VALUES (?, ?, ?, ?) ON CONFLICT(kind, ref, locale) DO UPDATE SET data = excluded.data', kind, String(ref), locale, JSON.stringify(kept));
  return kept;
}
export const dropTranslations = (kind, ref) => run('DELETE FROM translations WHERE kind = ? AND ref = ?', kind, String(ref));

// The same row, in one language.
export function inLanguage(kind, ref, locale, row) {
  if (!row || locale === siteSettings().locale) return row;
  const t = get('SELECT data FROM translations WHERE kind = ? AND ref = ? AND locale = ?', kind, String(ref), locale);
  return t ? { ...row, ...JSON.parse(t.data) } : row;
}

// ?lang= of a request, or the language of the site.
export const langOf = (query) => (LOCALES.includes(query?.lang) ? query.lang : siteSettings().locale);
