import { z } from 'zod';
import { all, get, run } from '../db.js';
import { config } from '../config.js';
import { canAdminGuild } from '../auth.js';
import { adminGuard, mainAdminGuard } from '../guards.js';
import { client, guildMeta, guildSummary, missingPermissions } from '../discord.js';
import { tr } from '../i18n.js';
import { maskConfig } from '../secrets.js';
import { setupLogChannels } from '../modules/logging.js';
import { hasPreview, previewModule, withLimits } from '../module-form.js';
import { SITE_DEFAULTS, saveSiteSettings } from '../settings.js';
import { findModule, forbiddenRole, getModule, hiddenCommands, modules, postsOf, runAction, saveModule, syncCommands } from '../modules/index.js';
import { color, httpsUrl, id as idSchema, now, slugify } from '../util.js';

// Secrets never leave the server: the panel gets a mask.
const shown = (mod, state) => ({ enabled: state.enabled, config: maskConfig(mod, state.config) });

const slugOf = (table, base, ownId = 0) => {
  let slug = slugify(base);
  for (let n = 2; get(`SELECT 1 FROM ${table} WHERE slug = ? AND id != ?`, slug, ownId); n++) slug = `${slugify(base)}-${n}`;
  return slug;
};

export default async function adminRoutes(app) {
  // Everything here needs an admin. Content and settings need an admin of the main guild.
  app.addHook('preHandler', adminGuard);
  const mainOnly = mainAdminGuard;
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
    const hidden = hiddenCommands(gid);
    return modules.map((m) => ({ hidden: hidden.filter((h) => h.module === m.name || h.by === m.name), name: m.name, title: m.title, description: m.description, fields: withLimits(m.fields, m.schema), presets: m.presets ?? [], preview: hasPreview(m), installed: !!m.installed, version: m.version ?? null, commands: [...(m.commands ?? []), ...(m.dynamicCommands?.(getModule(gid, m).config) ?? [])].map((c) => c.data.name), actions: (m.actions ?? []).map((a) => ({ key: a.key, label: a.label, help: a.help ?? null, channel: !!a.channel, fields: a.fields ?? [] })), posts: postsOf(gid, m), missing: missingPermissions(gid, m), ...shown(m, getModule(gid, m)) }));
  });

  // Builds the LOGS category and the log channels, then turns the Logging module on.
  app.post('/api/admin/guilds/:gid/logging/setup', async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const guild = client.guilds.cache.get(gid);
    if (!guild) return reply.code(503).send({ error: 'bot_offline', message: 'The bot is not connected to this server.' });
    const mod = findModule('logging');
    const next = await setupLogChannels(guild, structuredClone(getModule(gid, mod).config));
    return shown(mod, saveModule(gid, mod, true, next));
  });

  app.put('/api/admin/guilds/:gid/modules/:name', async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const mod = findModule(req.params.name);
    if (!mod) return reply.code(404).send({ error: 'not_found' });
    const d = z.object({ enabled: z.boolean(), config: z.unknown() }).parse(req.body);
    const role = forbiddenRole(gid, mod, d.config, req.user.id);
    if (role) return reply.code(403).send({ error: 'role', message: tr({ en: `Your own role must be above "${role.name}" to use it here.`, fr: `Ton propre rôle doit être au-dessus de « ${role.name} » pour l'utiliser ici.` }) });
    const saved = saveModule(gid, mod, d.enabled, d.config);
    await syncCommands(gid);
    return { ...shown(mod, saved), hidden: hiddenCommands(gid).filter((h) => h.module === mod.name || h.by === mod.name) };
  });

  // The messages these settings give, before they are saved. Sends and stores nothing.
  app.post('/api/admin/guilds/:gid/modules/:name/preview', { config: { rateLimit: { max: 120, timeWindow: '1 minute' } } }, async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const mod = findModule(req.params.name);
    if (!mod) return reply.code(404).send({ error: 'not_found' });
    try { return await previewModule(gid, mod, z.object({ config: z.unknown() }).parse(req.body).config, req.user.id); } catch (e) {
      if (e.status) return reply.code(e.status).send({ error: 'preview', message: e.message });
      throw e;
    }
  });

  // One color for every module of the server: each color field of the settings, lists included.
  app.post('/api/admin/guilds/:gid/style', async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const { color: c } = z.object({ color }).parse(req.body);
    let changed = 0;
    for (const mod of modules) {
      const paint = (fields, cfg) => { for (const f of fields ?? []) if (f.type === 'color') cfg[f.key] = c; else if (f.type === 'list') for (const item of cfg[f.key] ?? []) paint(f.fields, item); };
      const state = getModule(gid, mod);
      const next = structuredClone(state.config);
      paint(mod.fields, next);
      if (JSON.stringify(next) === JSON.stringify(state.config)) continue;
      saveModule(gid, mod, state.enabled, next);
      changed++;
    }
    return { changed };
  });

  // Name, picture, banner and bio of the bot in this server only. An empty value goes back to the usual one.
  const image = z.string().max(4_000_000).regex(/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/).nullable();
  app.put('/api/admin/guilds/:gid/bot', { bodyLimit: 9 * 1024 * 1024, config: { rateLimit: { max: 6, timeWindow: '1 minute' } } }, async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const d = z.object({ nick: z.string().trim().max(32).optional(), bio: z.string().trim().max(190).optional(), avatar: image.optional(), banner: image.optional() }).strict().parse(req.body);
    const guild = client.guilds.cache.get(gid);
    if (!guild) return reply.code(503).send({ error: 'bot_offline', message: 'The bot is not connected to this server.' });
    if ('nick' in d) d.nick ||= null;
    try { await guild.members.editMe(d); } catch (e) { return reply.code(400).send({ error: 'discord', message: e.message }); }
    return guildMeta(gid).bot;
  });

  // Runs a panel action of a module (post a panel, draw a winner...). The saved config is used, so save first.
  app.post('/api/admin/guilds/:gid/modules/:name/actions/:key', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
    const gid = guildParam(req, reply);
    if (!gid) return;
    const mod = findModule(req.params.name);
    if (!mod) return reply.code(404).send({ error: 'not_found' });
    try {
      return await runAction(gid, mod, req.params.key, z.object({ channelId: z.string().optional() }).passthrough().parse(req.body ?? {}));
    } catch (e) {
      return reply.code(e.status >= 400 && e.status < 600 ? e.status : 400).send({ error: 'action', message: e.message });
    }
  });

  // ---- Site settings ------------------------------------------------------
  app.put('/api/admin/settings', { preHandler: mainOnly }, async (req) =>
    saveSiteSettings(z.object({
      name: z.string().trim().min(1).max(60),
      tagline: z.string().trim().max(120),
      description: z.string().trim().max(300),
      homeBody: z.string().max(20000),
      inviteUrl: httpsUrl.or(z.literal('')),
      inviteLabel: z.string().trim().max(40),
      footer: z.string().trim().max(200),
      locale: z.enum(['en', 'fr']),
      newsName: z.string().trim().max(30),
      staffName: z.string().trim().max(30),
      staffRoles: z.array(z.string().regex(/^\d{17,20}$/)).max(12),
      staffPublic: z.boolean(),
      membersPublic: z.boolean(),
      simpleText: z.boolean().default(false),
      privacyOfficer: z.string().trim().max(80),
      privacyEmail: z.email().max(120).or(z.literal('')),
      privacyExtra: z.string().max(8000),
      dataLocation: z.string().trim().max(120),
      leaveDays: z.number().int().min(0).max(3650),
      modDays: z.number().int().min(0).max(3650),
      theme: z.object({
        mode: z.enum(['dark', 'semi', 'light']),
        preset: z.enum(['blurple', 'emerald', 'sunset', 'rose', 'ocean', 'mono']),
        accent: color.or(z.literal('')),
        radius: z.enum(['sharp', 'soft', 'round']),
        font: z.enum(['system', 'rounded', 'serif', 'mono']),
        layout: z.enum(['top', 'side']),
        hero: z.enum(['gradient', 'banner', 'minimal']),
      }),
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

}
