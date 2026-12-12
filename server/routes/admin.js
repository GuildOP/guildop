import { z } from 'zod';
import { all, get, run } from '../db.js';
import { config } from '../config.js';
import { canAdminGuild } from '../auth.js';
import { guildMeta, guildSummary } from '../discord.js';
import { SITE_DEFAULTS, saveSiteSettings } from '../settings.js';
import { findModule, getModule, modules, saveModule, syncCommands } from '../modules/index.js';
import { color, httpsUrl, id as idSchema, now, slugify } from '../util.js';

const slugOf = (table, base, ownId = 0) => {
  let slug = slugify(base);
  for (let n = 2; get(`SELECT 1 FROM ${table} WHERE slug = ? AND id != ?`, slug, ownId); n++) slug = `${slugify(base)}-${n}`;
  return slug;
};

export default async function adminRoutes(app) {
  // Everything under /api/admin needs an admin. Content and settings need an admin of the main guild.
  app.addHook('preHandler', async (req, reply) => {
    if (!req.url.startsWith('/api/admin')) return;
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    req.acc = await req.access();
    if (!req.acc.admin) return reply.code(403).send({ error: 'forbidden' });
  });
  const mainOnly = async (req, reply) => {
    if (!canAdminGuild(req.acc, config.mainGuild)) return reply.code(403).send({ error: 'forbidden' });
  };
  const guildParam = (req, reply) => {
    const { gid } = z.object({ gid: z.string() }).parse(req.params);
    if (!canAdminGuild(req.acc, gid)) return void reply.code(403).send({ error: 'forbidden' });
    return gid;
  };

  // ---- Guilds and modules -------------------------------------------------
  app.get('/api/admin/guilds', async (req) =>
    config.guilds.filter((g) => canAdminGuild(req.acc, g)).map((g) => ({ ...guildSummary(g), main: g === config.mainGuild })));

  app.get('/api/admin/guilds/:gid/meta', async (req, reply) => {
    const gid = guildParam(req, reply);
    return gid && guildMeta(gid);
  });

  app.get('/api/admin/guilds/:gid/modules', async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    return modules.map((m) => ({ name: m.name, title: m.title, description: m.description, fields: m.fields, ...getModule(gid, m) }));
  });

  app.put('/api/admin/guilds/:gid/modules/:name', async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const mod = findModule(req.params.name);
    if (!mod) return reply.code(404).send({ error: 'not_found' });
    const d = z.object({ enabled: z.boolean(), config: z.unknown() }).parse(req.body);
    const saved = saveModule(gid, mod, d.enabled, d.config);
    await syncCommands(gid);
    return saved;
  });

  // ---- Site settings ------------------------------------------------------
  app.put('/api/admin/settings', { preHandler: mainOnly }, async (req) =>
    saveSiteSettings(z.object({
      name: z.string().trim().min(1).max(60),
      tagline: z.string().trim().max(120),
      description: z.string().trim().max(300),
      accent: color,
      inviteUrl: httpsUrl.or(z.literal('')),
      footer: z.string().trim().max(200),
      locale: z.enum(['en', 'fr']),
      forumPublic: z.boolean(),
      membersPublic: z.boolean(),
    }).strict().parse(req.body)));
  app.get('/api/admin/settings/defaults', { preHandler: mainOnly }, async () => SITE_DEFAULTS);

  // ---- Pages ----------------------------------------------------------------
  const pageIn = z.object({ title: z.string().trim().min(1).max(100), body: z.string().max(60000), published: z.boolean(), inNav: z.boolean(), position: z.number().int().min(0).max(999).default(0) });
  app.get('/api/admin/pages', { preHandler: mainOnly }, async () => all('SELECT id, slug, title, published, in_nav AS inNav, position, updated_at FROM pages ORDER BY position, title'));
  app.get('/api/admin/pages/:id', { preHandler: mainOnly }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    return get('SELECT id, slug, title, body, published, in_nav AS inNav, position FROM pages WHERE id = ?', id) ?? reply.code(404).send({ error: 'not_found' });
  });
  app.post('/api/admin/pages', { preHandler: mainOnly }, async (req) => {
    const d = pageIn.parse(req.body);
    const r = run('INSERT INTO pages (slug, title, body, published, in_nav, position, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', slugOf('pages', d.title), d.title, d.body, +d.published, +d.inNav, d.position, now());
    return { id: Number(r.lastInsertRowid) };
  });
  app.put('/api/admin/pages/:id', { preHandler: mainOnly }, async (req) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = pageIn.parse(req.body);
    run('UPDATE pages SET title = ?, body = ?, published = ?, in_nav = ?, position = ?, updated_at = ? WHERE id = ?', d.title, d.body, +d.published, +d.inNav, d.position, now(), id);
    return { ok: true };
  });
  app.delete('/api/admin/pages/:id', { preHandler: mainOnly }, async (req) => {
    run('DELETE FROM pages WHERE id = ?', z.object({ id: idSchema }).parse(req.params).id);
    return { ok: true };
  });

  // ---- Blog posts -----------------------------------------------------------
  const postIn = z.object({ title: z.string().trim().min(1).max(140), excerpt: z.string().trim().max(300), body: z.string().max(100000), cover: httpsUrl.nullable().default(null), published: z.boolean() });
  app.get('/api/admin/posts', { preHandler: mainOnly }, async () => all('SELECT id, slug, title, published, published_at, updated_at FROM posts ORDER BY updated_at DESC'));
  app.get('/api/admin/posts/:id', { preHandler: mainOnly }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    return get('SELECT id, slug, title, excerpt, body, cover, published FROM posts WHERE id = ?', id) ?? reply.code(404).send({ error: 'not_found' });
  });
  app.post('/api/admin/posts', { preHandler: mainOnly }, async (req) => {
    const d = postIn.parse(req.body);
    const t = now();
    const r = run('INSERT INTO posts (slug, title, excerpt, body, cover, author_id, published, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', slugOf('posts', d.title), d.title, d.excerpt, d.body, d.cover, req.user.id, +d.published, d.published ? t : null, t);
    return { id: Number(r.lastInsertRowid) };
  });
  app.put('/api/admin/posts/:id', { preHandler: mainOnly }, async (req) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = postIn.parse(req.body);
    const t = now();
    // published_at is set the first time the post goes live and then kept.
    run('UPDATE posts SET title = ?, excerpt = ?, body = ?, cover = ?, published = ?, published_at = CASE WHEN ? = 1 THEN COALESCE(published_at, ?) ELSE published_at END, updated_at = ? WHERE id = ?', d.title, d.excerpt, d.body, d.cover, +d.published, +d.published, t, t, id);
    return { ok: true };
  });
  app.delete('/api/admin/posts/:id', { preHandler: mainOnly }, async (req) => {
    run('DELETE FROM posts WHERE id = ?', z.object({ id: idSchema }).parse(req.params).id);
    return { ok: true };
  });

  // ---- Forum categories -----------------------------------------------------
  const catIn = z.object({ name: z.string().trim().min(1).max(60), description: z.string().trim().max(200), position: z.number().int().min(0).max(999).default(0), staffOnly: z.boolean().default(false) });
  app.get('/api/admin/forum/categories', { preHandler: mainOnly }, async () => all('SELECT id, name, description, position, staff_only AS staffOnly FROM forum_categories ORDER BY position, id'));
  app.post('/api/admin/forum/categories', { preHandler: mainOnly }, async (req) => {
    const d = catIn.parse(req.body);
    return { id: Number(run('INSERT INTO forum_categories (name, description, position, staff_only) VALUES (?, ?, ?, ?)', d.name, d.description, d.position, +d.staffOnly).lastInsertRowid) };
  });
  app.put('/api/admin/forum/categories/:id', { preHandler: mainOnly }, async (req) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = catIn.parse(req.body);
    run('UPDATE forum_categories SET name = ?, description = ?, position = ?, staff_only = ? WHERE id = ?', d.name, d.description, d.position, +d.staffOnly, id);
    return { ok: true };
  });
  app.delete('/api/admin/forum/categories/:id', { preHandler: mainOnly }, async (req) => {
    run('DELETE FROM forum_categories WHERE id = ?', z.object({ id: idSchema }).parse(req.params).id);
    return { ok: true };
  });
}
