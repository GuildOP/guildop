import { z } from 'zod';
import { all, get, run, tx } from '../db.js';
import { config } from '../config.js';
import { COOKIE } from '../auth.js';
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
    const uid = req.user.id;
    reply.header('Content-Disposition', 'attachment; filename="my-data.json"');
    return {
      exportedAt: new Date().toISOString(),
      user: get('SELECT id, username, avatar, created_at, last_login FROM users WHERE id = ?', uid),
      profile: get('SELECT bio, accent, links, show_stats, updated_at FROM profiles WHERE user_id = ?', uid) ?? null,
      levels: all('SELECT guild_id, xp, level, messages FROM levels WHERE user_id = ?', uid),
      forumThreads: all('SELECT id, title, created_at FROM forum_threads WHERE author_id = ?', uid),
      forumPosts: all('SELECT id, thread_id, body, created_at FROM forum_posts WHERE author_id = ?', uid),
      moderationHistory: all('SELECT guild_id, action, reason, created_at FROM mod_actions WHERE user_id = ?', uid),
    };
  });

  // Deletes the account. Forum posts stay but lose their author. Moderation history is kept (safety record).
  app.delete('/api/me', write, async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    const uid = req.user.id;
    tx(() => {
      run('DELETE FROM levels WHERE user_id = ?', uid);
      run("UPDATE forum_threads SET author_id = '0' WHERE author_id = ?", uid);
      run("UPDATE forum_posts SET author_id = '0' WHERE author_id = ?", uid);
      run('DELETE FROM users WHERE id = ?', uid);
    });
    reply.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  });
}
