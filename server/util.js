import { z } from 'zod';
import { client } from './discord.js';
import { get } from './db.js';
import { avatarUrl } from './auth.js';

export const now = () => Math.floor(Date.now() / 1000);
export const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'untitled';
export const httpsUrl = z.string().url().max(500).refine((u) => u.startsWith('https://'), 'must start with https://');
export const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const id = z.coerce.number().int().positive();
export const page = (q, size = 20) => {
  const p = Math.max(1, Number.parseInt(q?.page ?? '1', 10) || 1);
  return { p, size, offset: (p - 1) * size };
};

// Display info for someone: guild member first, then our users table, then a placeholder.
export function person(userId, guildId) {
  const m = guildId && client.guilds.cache.get(guildId)?.members.cache.get(userId);
  if (m) return { id: userId, name: m.displayName, avatar: m.displayAvatarURL({ size: 128, extension: 'png' }), color: m.displayHexColor === '#000000' ? null : m.displayHexColor };
  const u = get('SELECT id, username, avatar FROM users WHERE id = ?', userId);
  if (u) return { id: u.id, name: u.username, avatar: avatarUrl(u), color: null };
  return { id: userId, name: 'Deleted user', avatar: 'https://cdn.discordapp.com/embed/avatars/0.png', color: null };
}
