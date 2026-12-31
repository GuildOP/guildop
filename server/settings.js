import { all, get, run } from './db.js';
import { brand, config } from './config.js';
import { client } from './discord.js';

// Site settings: brand.config.json gives the defaults, the admin panel overrides them.
export const SITE_DEFAULTS = {
  name: brand.name ?? '',
  tagline: brand.tagline ?? '',
  description: brand.description ?? '',
  inviteUrl: brand.inviteUrl ?? '',
  inviteLabel: '',
  homeBody: '',
  footer: brand.footer ?? '',
  locale: config.DEFAULT_LOCALE,
  botLocale: '', // the language of the bot, '' = the one of the site
  botOnly: false, // everyone sees the bot in that language, whatever the language of their Discord
  newsName: '',
  staffName: '',
  staffRoles: [],
  staffPublic: true,
  membersPublic: false,
  simpleText: false,
  // Privacy (Quebec Law 25): who answers for personal information, and how long data is kept in days (0 = no limit).
  privacyOfficer: '',
  privacyEmail: '',
  privacyExtra: '',
  dataLocation: config.HOSTED_BY,
  leaveDays: 0,
  modDays: 0,
  // Look of the site. Visitors can still switch between dark, semi-dark and light for themselves.
  theme: { mode: 'dark', preset: 'blurple', accent: brand.accent && brand.accent.toLowerCase() !== '#5865f2' ? brand.accent : '', radius: 'soft', font: 'system', layout: 'top', hero: 'gradient' },
};

// Read on every bot message (language), so the stored values stay in memory until one changes.
let stored = null;
function siteStored() {
  if (stored) return stored;
  const out = { ...SITE_DEFAULTS };
  for (const { key, value } of all('SELECT key, value FROM settings')) {
    if (key in out) out[key] = key === 'theme' ? { ...out.theme, ...JSON.parse(value) } : JSON.parse(value);
  }
  return (stored = out);
}

export function siteSettings() {
  const out = { ...siteStored() };
  // Until the owner picks a name, the site is called like the Discord server.
  if (!out.name) out.name = client.guilds.cache.get(config.mainGuild)?.name ?? 'My Guild';
  return out;
}

export const botLocale = () => siteSettings().botLocale || siteSettings().locale;

export function saveSiteSettings(patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (!(key in SITE_DEFAULTS)) continue;
    run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
  }
  stored = null;
  return siteSettings();
}

export const getSetting = (key) => {
  const row = get('SELECT value FROM settings WHERE key = ?', key);
  return row ? JSON.parse(row.value) : undefined;
};

export const setSetting = (key, value) => run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
