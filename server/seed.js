import { getSetting, saveSiteSettings, setSetting } from './settings.js';

// First start only: new installs forget people who left after 90 days, and old moderation records after two years.
// Existing installs keep what they had until the owner chooses (Admin, Privacy).
export function seed() {
  if (getSetting('seeded')) return;
  saveSiteSettings({ leaveDays: 90, modDays: 730 });
  setSetting('seeded', true);
}
