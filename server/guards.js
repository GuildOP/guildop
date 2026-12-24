import { config } from './config.js';
import { canAdminGuild } from './auth.js';

// preHandlers for the admin API. They return the reply when they stop a request.
export async function adminGuard(req, reply) {
  if (!req.user) return reply.code(401).send({ error: 'auth' });
  req.acc = await req.access();
  if (!req.acc.admin) return reply.code(403).send({ error: 'forbidden' });
}
export async function mainAdminGuard(req, reply) {
  await adminGuard(req, reply);
  if (reply.sent) return reply; // awaiting a reply gives undefined, so its value cannot be used here
  if (!canAdminGuild(req.acc, config.mainGuild)) return reply.code(403).send({ error: 'forbidden' });
}
