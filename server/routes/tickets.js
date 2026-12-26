import { z } from 'zod';
import { findModule } from '../modules/index.js';

const read = { config: { rateLimit: { max: 120, timeWindow: '1 minute' } } };
const write = { config: { rateLimit: { max: 40, timeWindow: '1 minute' } } };
const ACTIONS = ['reply', 'editReply', 'deleteReply', 'edit', 'note', 'deleteNote', 'close', 'restore'];

// The tickets on the site. The module says who may see and do what: null = not there, or not theirs. The answer is the same.
export default async function ticketRoutes(app) {
  app.addHook('preHandler', async (req, reply) => {
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    req.desk = findModule('tickets')?.desk;
    if (!req.desk) return reply.code(404).send({ error: 'not_found' });
    req.who = { userId: req.user.id, adminOf: (await req.access()).adminGuilds };
  });
  const answer = (reply, found) => found ?? reply.code(404).send({ error: 'not_found' });
  const ticketId = (req) => z.object({ id: z.string().regex(/^\d{1,15}$/).transform(Number) }).passthrough().parse(req.params).id;

  app.get('/api/tickets/servers', read, async (req) => req.desk.guilds(req.who));
  app.get('/api/tickets', read, async (req, reply) => {
    const d = z.object({ guild: z.string().regex(/^\d{17,20}$/), view: z.enum(['open', 'closed', 'kept']).default('open'), q: z.string().max(100).default(''), before: z.coerce.number().int().positive().optional() }).parse(req.query);
    return answer(reply, req.desk.list({ guildId: d.guild, view: d.view, q: d.q, before: d.before, ...req.who }));
  });
  app.get('/api/tickets/:id', read, async (req, reply) => answer(reply, await req.desk.get({ id: ticketId(req), ...req.who })));
  app.post('/api/tickets/:id/:action', write, async (req, reply) => {
    const action = z.enum(ACTIONS).parse(req.params.action);
    return answer(reply, await req.desk.act({ id: ticketId(req), action, body: req.body ?? {}, ...req.who }));
  });
}
