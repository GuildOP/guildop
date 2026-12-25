import { AsyncLocalStorage } from 'node:async_hooks';
import { siteSettings } from './settings.js';

// Who the bot is answering right now: { locale, simple }. Empty outside of a private answer, and then the language of the
// site is used, because a message in a channel is read by everyone.
const reader = new AsyncLocalStorage();
export const LOCALES = ['en', 'fr'];

// 'fr', 'en-US', 'es-ES' -> one of our languages, or null when we do not speak it.
export const speak = (locale) => LOCALES.find((l) => String(locale ?? '').toLowerCase().split('-')[0] === l) ?? null;
// Simple text: no bars made of symbols. Asked by a member for their private answers, or by the owner for everyone.
export const simpleNow = () => !!(reader.getStore()?.simple || siteSettings().simpleText);
export const localeNow = () => reader.getStore()?.locale ?? siteSettings().locale;

// tr({ en: 'Hello', fr: 'Bonjour' }) picks the language of the reader.
export const tr = (o) => o[localeNow()] ?? o.en;
export const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

// Runs fn in the language of one person (private answers), or in the language of the site (messages for everyone).
export const inLocale = (locale, fn, simple = false) => reader.run({ locale, simple }, fn);
export const shared = (fn) => (...args) => reader.run({}, () => fn(...args));
