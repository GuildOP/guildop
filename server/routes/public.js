import { z } from 'zod';
import { all, get } from '../db.js';
import { config } from '../config.js';
import { client, guildSummary } from '../discord.js';
import { siteSettings } from '../settings.js';
import { avatarUrl } from '../auth.js';
import { isOldDefaultPage, policy } from '../privacy.js';
import { page, person } from '../util.js';

export default async function publicRoutes(app) {
  app.get('/api/site', async () => ({
    settings: siteSettings(),
    guild: guildSummary(config.mainGuild),
    nav: all('SELECT slug, title FROM pages WHERE published = 1 AND in_nav = 1 ORDER BY position, title'),
    feeds: all("SELECT id, title FROM feeds WHERE placement = 'page' ORDER BY position, id"),
    bot: client.user ? { name: client.user.username, avatar: client.user.displayAvatarURL({ size: 128, extension: 'png' }) } : null,
    devLogin: config.devLogin,
  }));

  app.get('/api/me', async (req) => {
    if (!req.user) return { user: null, member: false, admin: false, adminGuilds: [] };
    const acc = await req.access();
    return { user: { ...req.user, avatarUrl: avatarUrl(req.user) }, ...acc };
  });

  app.get('/api/posts', async (req) => {
    const { p, size, offset } = page(req.query, 9);
    const rows = all('SELECT slug, title, excerpt, cover, author_id, published_at FROM posts WHERE published = 1 ORDER BY published_at DESC LIMIT ? OFFSET ?', size, offset);
    const total = get('SELECT COUNT(*) AS n FROM posts WHERE published = 1').n;
    return { total, page: p, pages: Math.max(1, Math.ceil(total / size)), items: rows.map((r) => ({ ...r, author: person(r.author_id, config.mainGuild) })) };
  });

  app.get('/api/posts/:slug', async (req, reply) => {
    const { slug } = z.object({ slug: z.string().max(100) }).parse(req.params);
    const r = get('SELECT slug, title, excerpt, body, cover, author_id, published_at FROM posts WHERE slug = ? AND published = 1', slug);
    if (!r) return reply.code(404).send({ error: 'not_found' });
    return { ...r, author: person(r.author_id, config.mainGuild) };
  });

  app.get('/api/pages/:slug', async (req, reply) => {
    const { slug } = z.object({ slug: z.string().max(100) }).parse(req.params);
    const r = get('SELECT slug, title, body, updated_at FROM pages WHERE slug = ? AND published = 1', slug);
    if (slug === 'privacy') {
      // Generated from what is really on. A page the owner wrote comes first, then the generated part.
      const auto = policy(req.query.lang === 'fr' || (req.query.lang !== 'en' && siteSettings().locale === 'fr') ? 'fr' : 'en');
      return r && !isOldDefaultPage(r.body) ? { ...r, body: `${r.body}\n\n---\n\n${auto.body}` } : auto;
    }
    return r ?? reply.code(404).send({ error: 'not_found' });
  });
}
