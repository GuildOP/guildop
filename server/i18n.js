import { AsyncLocalStorage } from 'node:async_hooks';
import { Locale } from 'discord.js';
import { LOCALES, languages } from './locales.js';
import { botLocale, siteSettings } from './settings.js';

// Who the bot is answering right now: { locale, simple }. Empty outside of a private answer, and then the language of the
// bot is used, because a message in a channel is read by everyone.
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
export const localeNow = () => reader.getStore()?.locale ?? botLocale();
// The language for someone whose Discord is in `locale`. Undefined = the one of the bot.
export const speakFor = (locale) => (siteSettings().botOnly ? undefined : speak(locale) ?? undefined);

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
  if (siteSettings().botOnly) return inOneLanguage(command, languages.get(botLocale()));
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

// The same for everyone. A name keeps its usual value, which is how Discord sends the command back, and shows as the word
// of that language in every language of Discord. The rest is written in that language.
function inOneLanguage(command, l) {
  const c = structuredClone(command);
  const said = (item, field, word, max) => {
    const out = l.discord.map((code) => item[`${field}_localizations`]?.[code]).find(Boolean) ?? word;
    delete item[`${field}_localizations`];
    return out && out.length <= max ? out : item[field];
  };
  const each = (item, top) => {
    if ('value' in item) { item.name = said(item, 'name', l.text[item.name], 100); return; }
    const name = said(item, 'name', top ? l.commands[item.name] : undefined, 32);
    if (name !== item.name) item.name_localizations = Object.fromEntries(Object.values(Locale).map((code) => [code, name]));
    if (item.description) item.description = said(item, 'description', l.text[item.description], 100);
    for (const o of [...(item.options ?? []), ...(item.choices ?? [])]) each(o, false);
  };
  each(c, true);
  return c;
}

// Runs fn in the language of one person (private answers), or in the language of the bot (messages for everyone).
export const inLocale = (locale, fn, simple = false) => reader.run({ locale, simple }, fn);
export const shared = (fn) => (...args) => reader.run({}, () => fn(...args));
