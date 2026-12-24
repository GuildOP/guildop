import { z } from 'zod';
import { createReadStream } from 'node:fs';
import { config } from '../config.js';
import { client } from '../discord.js';
import { backupNow, lastBackup } from '../backup.js';
import { run } from '../db.js';
import { mainAdminGuard } from '../guards.js';
import { eraseUser, exportUser, privacyStatus } from '../privacy.js';
import { id as idSchema, now } from '../util.js';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
// The register of confidentiality incidents that Law 25 asks every organisation to keep (at least five years).
const incident = z.object({
  happenedAt: day, knownAt: day,
  description: z.string().trim().min(1).max(4000),
  data: z.string().trim().max(1000).default(''),
  people: z.number().int().min(0).max(1e7).default(0),
  serious: z.boolean().default(false),
  notified: z.string().trim().max(1000).default(''),
  measures: z.string().trim().max(4000).default(''),
});
const person = z.object({ userId: z.string().regex(/^\d{17,20}$/) });

export default async function privacyRoutes(app) {
  app.addHook('preHandler', mainAdminGuard);
  // The whole database, about everybody: only the owner of the Discord server may take it.
  const isOwner = (req) => client.guilds.cache.get(config.mainGuild)?.ownerId === req.user.id;
  app.get('/api/admin/privacy', async (req) => ({ ...privacyStatus(), backup: { at: lastBackup(), days: config.BACKUP_KEEP, owner: isOwner(req) } }));
  app.get('/api/admin/backup', { config: { rateLimit: { max: 5, timeWindow: '10 minutes' } } }, async (req, reply) => {
    if (!isOwner(req)) return reply.code(403).send({ error: 'Only the owner of the Discord server can download the database.' });
    req.log.warn({ by: req.user.id }, 'database downloaded');
    const file = await backupNow();
    reply.header('Content-Disposition', 'attachment; filename="guildop.sqlite"').type('application/vnd.sqlite3');
    return createReadStream(file);
  });

  app.post('/api/admin/privacy/incidents', async (req) => {
    const d = incident.parse(req.body);
    const r = run('INSERT INTO incidents (happened_at, known_at, description, data, people, serious, notified, measures, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      d.happenedAt, d.knownAt, d.description, d.data, d.people, +d.serious, d.notified, d.measures, req.user.id, now());
    return { id: Number(r.lastInsertRowid) };
  });
  app.put('/api/admin/privacy/incidents/:id', async (req) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const d = incident.parse(req.body);
    run('UPDATE incidents SET happened_at = ?, known_at = ?, description = ?, data = ?, people = ?, serious = ?, notified = ?, measures = ? WHERE id = ?',
      d.happenedAt, d.knownAt, d.description, d.data, d.people, +d.serious, d.notified, d.measures, id);
    return { ok: true };
  });

  // Requests that arrive by email, from someone who left the server for example.
  app.get('/api/admin/privacy/person/:userId', async (req, reply) => {
    const { userId } = person.parse(req.params);
    req.log.warn({ by: req.user.id, userId }, 'privacy export by an admin');
    reply.header('Content-Disposition', `attachment; filename="data-${userId}.json"`);
    return exportUser(userId);
  });
  app.delete('/api/admin/privacy/person/:userId', async (req) => {
    const { userId } = person.parse(req.params);
    req.log.warn({ by: req.user.id, userId }, 'privacy erasure by an admin');
    return { kept: eraseUser(userId) };
  });
}
