import { z } from 'zod';
import { all, get, run, tx } from '../db.js';
import { config } from '../config.js';
import { siteSettings } from '../settings.js';
import { id as idSchema, now, page, person } from '../util.js';

const body = z.string().trim().min(1).max(8000);
const title = z.string().trim().min(3).max(120);

export default async function forumRoutes(app) {
  const write = { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } };

  // Reading: members, or everyone if the owner opened the forum. Staff-only categories: admins.
  const readGate = async (req, reply) => {
    req.acc = await req.access();
    if (!siteSettings().forumPublic && !req.acc.member) return reply.code(req.user ? 403 : 401).send({ error: req.user ? 'members_only' : 'auth' });
  };
  const writeGate = async (req, reply) => {
    req.acc = await req.access();
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    if (!req.acc.member) return reply.code(403).send({ error: 'members_only' });
  };
  const visible = (req, cat) => cat && (!cat.staff_only || req.acc.adminGuilds.includes(config.mainGuild));
  const isAdmin = (req) => req.acc.adminGuilds.includes(config.mainGuild);
  const author = (uid) => person(uid, config.mainGuild);

  app.get('/api/forum/categories', { preHandler: readGate }, async (req) => {
    const cats = all('SELECT * FROM forum_categories ORDER BY position, id').filter((c) => visible(req, c));
    return cats.map((c) => {
      const t = get('SELECT COUNT(*) AS threads FROM forum_threads WHERE category_id = ?', c.id);
      const last = get('SELECT id, title, author_id, last_post_at FROM forum_threads WHERE category_id = ? ORDER BY last_post_at DESC LIMIT 1', c.id);
      return { id: c.id, name: c.name, description: c.description, staffOnly: !!c.staff_only, threads: t.threads, last: last && { id: last.id, title: last.title, at: last.last_post_at, author: author(last.author_id) } };
    });
  });

  app.get('/api/forum/categories/:id/threads', { preHandler: readGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const cat = get('SELECT * FROM forum_categories WHERE id = ?', id);
    if (!visible(req, cat)) return reply.code(404).send({ error: 'not_found' });
    const { p, size, offset } = page(req.query, 25);
    const total = get('SELECT COUNT(*) AS n FROM forum_threads WHERE category_id = ?', id).n;
    const items = all('SELECT id, title, author_id, pinned, locked, created_at, last_post_at, (SELECT COUNT(*) FROM forum_posts WHERE thread_id = forum_threads.id) AS posts FROM forum_threads WHERE category_id = ? ORDER BY pinned DESC, last_post_at DESC LIMIT ? OFFSET ?', id, size, offset);
    return { category: { id: cat.id, name: cat.name, description: cat.description }, total, page: p, pages: Math.max(1, Math.ceil(total / size)), items: items.map((t) => ({ ...t, pinned: !!t.pinned, locked: !!t.locked, author: author(t.author_id) })) };
  });

  app.get('/api/forum/threads/:id', { preHandler: readGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const t = get('SELECT * FROM forum_threads WHERE id = ?', id);
    const cat = t && get('SELECT * FROM forum_categories WHERE id = ?', t.category_id);
    if (!t || !visible(req, cat)) return reply.code(404).send({ error: 'not_found' });
    const { p, size, offset } = page(req.query, 20);
    const total = get('SELECT COUNT(*) AS n FROM forum_posts WHERE thread_id = ?', id).n;
    const posts = all('SELECT id, author_id, body, created_at, edited_at FROM forum_posts WHERE thread_id = ? ORDER BY id LIMIT ? OFFSET ?', id, size, offset);
    return {
      thread: { id: t.id, title: t.title, pinned: !!t.pinned, locked: !!t.locked, category: { id: cat.id, name: cat.name } },
      total, page: p, pages: Math.max(1, Math.ceil(total / size)),
      posts: posts.map((x) => ({ ...x, author: author(x.author_id), mine: x.author_id === req.user?.id })),
    };
  });

  app.post('/api/forum/categories/:id/threads', { ...write, preHandler: writeGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const data = z.object({ title, body }).parse(req.body);
    const cat = get('SELECT * FROM forum_categories WHERE id = ?', id);
    if (!visible(req, cat)) return reply.code(404).send({ error: 'not_found' });
    const t = now();
    const threadId = tx(() => {
      const tid = run('INSERT INTO forum_threads (category_id, author_id, title, created_at, last_post_at) VALUES (?, ?, ?, ?, ?)', id, req.user.id, data.title, t, t).lastInsertRowid;
      run('INSERT INTO forum_posts (thread_id, author_id, body, created_at) VALUES (?, ?, ?, ?)', tid, req.user.id, data.body, t);
      return tid;
    });
    return { id: Number(threadId) };
  });

  app.post('/api/forum/threads/:id/posts', { ...write, preHandler: writeGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const data = z.object({ body }).parse(req.body);
    const th = get('SELECT * FROM forum_threads WHERE id = ?', id);
    const cat = th && get('SELECT * FROM forum_categories WHERE id = ?', th.category_id);
    if (!th || !visible(req, cat)) return reply.code(404).send({ error: 'not_found' });
    if (th.locked && !isAdmin(req)) return reply.code(403).send({ error: 'locked' });
    const t = now();
    tx(() => {
      run('INSERT INTO forum_posts (thread_id, author_id, body, created_at) VALUES (?, ?, ?, ?)', id, req.user.id, data.body, t);
      run('UPDATE forum_threads SET last_post_at = ? WHERE id = ?', t, id);
    });
    return { ok: true };
  });

  app.put('/api/forum/posts/:id', { ...write, preHandler: writeGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const data = z.object({ body }).parse(req.body);
    const p = get('SELECT author_id FROM forum_posts WHERE id = ?', id);
    if (!p) return reply.code(404).send({ error: 'not_found' });
    if (p.author_id !== req.user.id && !isAdmin(req)) return reply.code(403).send({ error: 'forbidden' });
    run('UPDATE forum_posts SET body = ?, edited_at = ? WHERE id = ?', data.body, now(), id);
    return { ok: true };
  });

  app.delete('/api/forum/posts/:id', { ...write, preHandler: writeGate }, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const p = get('SELECT author_id, thread_id FROM forum_posts WHERE id = ?', id);
    if (!p) return reply.code(404).send({ error: 'not_found' });
    if (p.author_id !== req.user.id && !isAdmin(req)) return reply.code(403).send({ error: 'forbidden' });
    const first = get('SELECT MIN(id) AS id FROM forum_posts WHERE thread_id = ?', p.thread_id).id === id;
    // Deleting the opening post removes the whole thread.
    if (first) run('DELETE FROM forum_threads WHERE id = ?', p.thread_id);
    else run('DELETE FROM forum_posts WHERE id = ?', id);
    return { ok: true, threadDeleted: first };
  });

  app.patch('/api/forum/threads/:id', { ...write, preHandler: writeGate }, async (req, reply) => {
    if (!isAdmin(req)) return reply.code(403).send({ error: 'forbidden' });
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = z.object({ pinned: z.boolean().optional(), locked: z.boolean().optional() }).parse(req.body);
    if (d.pinned !== undefined) run('UPDATE forum_threads SET pinned = ? WHERE id = ?', d.pinned ? 1 : 0, id);
    if (d.locked !== undefined) run('UPDATE forum_threads SET locked = ? WHERE id = ?', d.locked ? 1 : 0, id);
    return { ok: true };
  });
}
