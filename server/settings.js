import { all, get, run } from './db.js';
import { brand, config } from './config.js';
import { client } from './discord.js';

// Site settings: brand.config.json gives the defaults, the admin panel overrides them.
export const SITE_DEFAULTS = {
  name: brand.name ?? '',
  tagline: brand.tagline ?? '',
  description: brand.description ?? '',
  accent: brand.accent ?? '#5865f2',
  inviteUrl: brand.inviteUrl ?? '',
  footer: brand.footer ?? '',
  locale: config.DEFAULT_LOCALE,
  newsName: '',
  staffName: '',
  staffRoles: [],
  staffPublic: true,
  membersPublic: false,
};

export function siteSettings() {
  const out = { ...SITE_DEFAULTS };
  for (const { key, value } of all('SELECT key, value FROM settings')) {
    if (key in out) out[key] = JSON.parse(value);
  }
  // Until the owner picks a name, the site is called like the Discord server.
  if (!out.name) out.name = client.guilds.cache.get(config.mainGuild)?.name ?? 'My Guild';
  return out;
}

export function saveSiteSettings(patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (!(key in SITE_DEFAULTS)) continue;
    run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
  }
  return siteSettings();
}

export const getSetting = (key) => {
  const row = get('SELECT value FROM settings WHERE key = ?', key);
  return row ? JSON.parse(row.value) : undefined;
};
