import { z } from 'zod';
import { all, get, run } from '../db.js';
import { mainAdminGuard } from '../guards.js';
import { feedChannel, feedItems } from '../feed.js';
import { id as idSchema } from '../util.js';

const feedIn = z.object({
  title: z.string().trim().min(1).max(60),
  channelId: z.string().regex(/^\d{17,20}$/),
  placement: z.enum(['home', 'news', 'page']),
  limit: z.number().int().min(1).max(25),
  position: z.number().int().min(0).max(999).default(0),
});
const row = (r) => ({ id: r.id, title: r.title, channelId: r.channel_id, placement: r.placement, limit: r.limit_n, position: r.position });

export default async function feedRoutes(app) {
  // Public: the feeds for one place ("home", "news"), or one feed by id (its own page).
  app.get('/api/feeds', async (req) => {
    const { placement } = z.object({ placement: z.enum(['home', 'news']) }).parse(req.query);
    const feeds = all('SELECT * FROM feeds WHERE placement = ? ORDER BY position, id', placement);
    return Promise.all(feeds.map(async (f) => ({ id: f.id, title: f.title, ...(await feedItems(f)) })));
  });
  app.get('/api/feeds/:id', async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const f = get('SELECT * FROM feeds WHERE id = ?', id);
    return f ? { id: f.id, title: f.title, ...(await feedItems(f)) } : reply.code(404).send({ error: 'not_found' });
  });

  const admin = { preHandler: [mainAdminGuard] };
  app.get('/api/admin/feeds', admin, async () => all('SELECT * FROM feeds ORDER BY position, id').map(row));
  const checked = (d, reply) => {
    if (!feedChannel(d.channelId)) return void reply.code(400).send({ error: 'invalid', issues: [{ path: 'channelId', message: 'Pick a channel that everyone can read' }] });
    return d;
  };
  app.post('/api/admin/feeds', admin, async (req, reply) => {
    const d = checked(feedIn.parse(req.body), reply);
    if (!d) return;
    return { id: Number(run('INSERT INTO feeds (title, channel_id, placement, limit_n, position) VALUES (?, ?, ?, ?, ?)', d.title, d.channelId, d.placement, d.limit, d.position).lastInsertRowid) };
  });
  app.put('/api/admin/feeds/:id', admin, async (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = checked(feedIn.parse(req.body), reply);
    if (!d) return;
    run('UPDATE feeds SET title = ?, channel_id = ?, placement = ?, limit_n = ?, position = ? WHERE id = ?', d.title, d.channelId, d.placement, d.limit, d.position, id);
    return { ok: true };
  });
  app.delete('/api/admin/feeds/:id', admin, async (req) => {
    run('DELETE FROM feeds WHERE id = ?', z.object({ id: idSchema }).parse(req.params).id);
    return { ok: true };
  });
}
