import { siteSettings } from './settings.js';

// tr({ en: 'Hello', fr: 'Bonjour' }) picks the language chosen in the admin settings.
export const tr = (o) => o[siteSettings().locale] ?? o.en;
export const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
