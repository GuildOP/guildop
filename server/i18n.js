import { AsyncLocalStorage } from 'node:async_hooks';
import { LOCALES, languages } from './locales.js';
import { siteSettings } from './settings.js';

// Who the bot is answering right now: { locale, simple }. Empty outside of a private answer, and then the language of the
// site is used, because a message in a channel is read by everyone.
const reader = new AsyncLocalStorage();
export { LOCALES };

// 'fr', 'en-US', 'es-419' -> one of our languages, or null when we do not speak it.
export function speak(locale) {
  const want = String(locale ?? '').toLowerCase();
  if (!want) return null;
  const same = (code) => code.toLowerCase() === want;
  return LOCALES.find((l) => same(l) || languages.get(l).discord.some(same)) ?? LOCALES.find((l) => l.toLowerCase().split('-')[0] === want.split('-')[0]) ?? null;
}
// Simple text: no bars made of symbols. Asked by a member for their private answers, or by the owner for everyone.
export const simpleNow = () => !!(reader.getStore()?.simple || siteSettings().simpleText);
export const localeNow = () => reader.getStore()?.locale ?? siteSettings().locale;

export const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

// tr('Hello {name}', { name }) finds the sentence in the file of the language of the reader (locales/*.json).
// Modules outside of this repository carry their own languages: tr({ en: 'Hello', fr: 'Bonjour' }).
export function tr(o, vars) {
  const en = typeof o === 'string' ? o : o?.en;
  const locale = localeNow();
  const said = (typeof o === 'object' && o?.[locale]) || languages.get(locale)?.text[en] || en;
  return vars ? fill(said, vars) : said;
}

// Slash commands in every language. Discord shows each person the one of their app. What a module wrote itself wins.
export function localize(command) {
  const each = (item, fn) => { fn(item); for (const o of item.options ?? []) each(o, fn); for (const c of item.choices ?? []) fn(c); };
  const put = (item, field, find, max) => {
    const out = { ...item[`${field}_localizations`] };
    for (const l of languages.values()) {
      const said = find(l);
      if (said && said !== item[field] && said.length <= max) for (const code of l.discord) out[code] ??= said;
    }
    if (Object.keys(out).length) item[`${field}_localizations`] = out;
  };
  const c = structuredClone(command);
  put(c, 'name', (l) => l.commands[c.name], 32);
  each(c, (item) => {
    if (item.description) put(item, 'description', (l) => l.text[item.description], 100);
    if ('value' in item) put(item, 'name', (l) => l.text[item.name], 100);
  });
  return c;
}

// Runs fn in the language of one person (private answers), or in the language of the site (messages for everyone).
export const inLocale = (locale, fn, simple = false) => reader.run({ locale, simple }, fn);
export const shared = (fn) => (...args) => reader.run({}, () => fn(...args));
