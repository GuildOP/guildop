import { z } from 'zod';
import { get, run } from '../db.js';
import { COOKIE, clearOpts } from '../auth.js';
import { eraseUser, exportUser } from '../privacy.js';
import { color, httpsUrl, now } from '../util.js';

const profileSchema = z.object({
  bio: z.string().max(500).default(''),
  accent: color.nullable().default(null),
  links: z.array(z.object({ label: z.string().trim().min(1).max(30), url: httpsUrl })).max(5).default([]),
  showStats: z.boolean().default(true),
});

export default async function accountRoutes(app) {
  const write = { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } };

  app.get('/api/me/profile', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    const r = get('SELECT bio, accent, links, show_stats FROM profiles WHERE user_id = ?', req.user.id);
    return r ? { bio: r.bio, accent: r.accent, links: JSON.parse(r.links), showStats: !!r.show_stats } : profileSchema.parse({});
  });

  app.put('/api/me/profile', write, async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    if (!(await req.access()).member) return reply.code(403).send({ error: 'members_only' });
    const p = profileSchema.parse(req.body);
    run(
      `INSERT INTO profiles (user_id, bio, accent, links, show_stats, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET bio = excluded.bio, accent = excluded.accent, links = excluded.links, show_stats = excluded.show_stats, updated_at = excluded.updated_at`,
      req.user.id, p.bio, p.accent, JSON.stringify(p.links), p.showStats ? 1 : 0, now(),
    );
    return p;
  });

  // Quebec Law 25 / GDPR: everything we hold about you, as a download.
  app.get('/api/me/export', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    reply.header('Content-Disposition', 'attachment; filename="my-data.json"');
    return exportUser(req.user.id);
  });

  // Deletes the account and everything modules keep about it. The answer lists what had to be kept (moderation).
  app.delete('/api/me', write, async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    const kept = eraseUser(req.user.id);
    reply.clearCookie(COOKIE, clearOpts);
    return { ok: true, kept };
  });
}
