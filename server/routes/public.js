import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { all, get } from '../db.js';
import { ROOT, config } from '../config.js';
import { botReady, client, guildSummary } from '../discord.js';
import { siteSettings } from '../settings.js';
import { avatarUrl } from '../auth.js';
import { findModule } from '../modules/index.js';
import { isOldDefaultPage, policy } from '../privacy.js';
import { languages } from '../locales.js';
import { inLanguage, langOf } from '../translations.js';
import { trialInvite } from '../trial.js';
import { page, person } from '../util.js';

const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

export default async function publicRoutes(app) {
  // The words of the interface in one language, for the browser. They change only with an update.
  app.get('/api/locales/:code', async (req, reply) => {
    const l = languages.get(req.params.code);
    if (!l) return reply.code(404).send({ error: 'not_found' });
    reply.header('Cache-Control', 'no-cache').header('ETag', l.etag);
    if (req.headers['if-none-match'] === l.etag) return reply.code(304).send();
    return { code: l.code, dir: l.dir, site: l.site, text: l.text };
  });
  // Ready-made texts for pages, news and embeds.
  app.get('/api/locales/:code/content', async (req, reply) => languages.get(req.params.code)?.content ?? reply.code(404).send({ error: 'not_found' }));

  // For whoever watches this bot: 200 when the site and the bot are both online, 503 when only the site is.
  app.get('/api/health', async (req, reply) => reply.code(botReady() ? 200 : 503).send({ version: VERSION, bot: botReady() }));

  app.get('/api/site', async (req) => ({
    settings: inLanguage('site', 0, langOf(req.query), siteSettings()),
    languages: [...languages.values()].map(({ code, name }) => ({ code, name })),
    guild: guildSummary(config.mainGuild),
    docs: config.SHOW_DOCS,
    trial: config.TRIAL_DAYS ? { days: config.TRIAL_DAYS, invite: trialInvite() } : null,
    nav: all('SELECT id, slug, title, link FROM pages WHERE published = 1 AND in_nav = 1 ORDER BY position, title').map((p) => ({ slug: p.slug, link: p.link, title: inLanguage('page', p.id, langOf(req.query), p).title })),
    feeds: all("SELECT id, title FROM feeds WHERE placement = 'page' ORDER BY position, id"),
    bot: client.user ? { name: client.user.username, avatar: client.user.displayAvatarURL({ size: 128, extension: 'png' }) } : null,
    devLogin: config.devLogin,
  }));

  app.get('/api/me', async (req) => {
    if (!req.user) return { user: null, member: false, admin: false, adminGuilds: [] };
    const acc = await req.access();
    // Staff who answer tickets get that part of the dashboard without being an admin.
    const tickets = !!findModule('tickets')?.desk?.guilds({ userId: req.user.id, adminOf: acc.adminGuilds }).length;
    return { user: { ...req.user, avatarUrl: avatarUrl(req.user) }, ...acc, tickets };
  });

  app.get('/api/posts', async (req) => {
    const { p, size, offset } = page(req.query, 9);
    const rows = all('SELECT id, slug, title, excerpt, cover, author_id, published_at FROM posts WHERE published = 1 ORDER BY published_at DESC LIMIT ? OFFSET ?', size, offset)
      .map(({ id, ...r }) => ({ ...r, title: inLanguage('post', id, langOf(req.query), r).title, excerpt: inLanguage('post', id, langOf(req.query), r).excerpt }));
    const total = get('SELECT COUNT(*) AS n FROM posts WHERE published = 1').n;
    return { total, page: p, pages: Math.max(1, Math.ceil(total / size)), items: rows.map((r) => ({ ...r, author: person(r.author_id, config.mainGuild) })) };
  });

  app.get('/api/posts/:slug', async (req, reply) => {
    const { slug } = z.object({ slug: z.string().max(100) }).parse(req.params);
    const found = get('SELECT id, slug, title, excerpt, body, cover, author_id, published_at FROM posts WHERE slug = ? AND published = 1', slug);
    if (!found) return reply.code(404).send({ error: 'not_found' });
    const { id, ...r } = inLanguage('post', found.id, langOf(req.query), found);
    return { ...r, author: person(r.author_id, config.mainGuild) };
  });

  app.get('/api/pages/:slug', async (req, reply) => {
    const { slug } = z.object({ slug: z.string().max(100) }).parse(req.params);
    const lang = langOf(req.query);
    const found = get("SELECT id, slug, title, body, updated_at FROM pages WHERE slug = ? AND published = 1 AND link = ''", slug);
    const r = found && inLanguage('page', found.id, lang, found);
    if (r) delete r.id;
    if (slug === 'privacy') {
      // Generated from what is really on. A page the owner wrote comes first, then the generated part.
      const auto = policy(lang);
      return r && !isOldDefaultPage(r.body) ? { ...r, body: `${r.body}\n\n---\n\n${auto.body}` } : auto;
    }
    return r ?? reply.code(404).send({ error: 'not_found' });
  });
}
