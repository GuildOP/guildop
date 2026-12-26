import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { config } from '../config.js';
import { COOKIE, access, cookieName, clearOpts, cookieOpts, createSession, destroySession, exchangeCode, oauthUrl, upsertUser } from '../auth.js';
import { botReady } from '../discord.js';

const STATE = cookieName('guildop_state');
const DEV_USERS = { admin: { id: '900000000000000001', username: 'Dev Admin' }, member: { id: '900000000000000002', username: 'Dev Member' } };
export const devUser = (id) => Object.values(DEV_USERS).find((u) => u.id === id);

export default async function authRoutes(app) {
  const limit = { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } };

  // Back to the page they came from, such as a ticket. Only a path of this site.
  const pathOf = (s) => (/^\/(?![/\\])[\w\-./~%]{0,300}$/.test(s ?? '') && !/^\/api\//.test(s) ? s : '/');

  app.get('/api/auth/login', limit, async (req, reply) => {
    const state = randomBytes(16).toString('base64url');
    reply.setCookie(STATE, `${state}|${pathOf(req.query.next)}`, { ...cookieOpts, maxAge: 600 }).redirect(oauthUrl(state));
  });

  app.get('/api/auth/callback', limit, async (req, reply) => {
    const q = z.object({ code: z.string().max(200), state: z.string().max(100) }).safeParse(req.query);
    const [expected, next] = (req.cookies[STATE] ?? '').split('|');
    reply.clearCookie(STATE, clearOpts);
    if (!q.success || !expected || q.data.state !== expected) return reply.redirect('/?error=login');
    try {
      const u = await exchangeCode(q.data.code);
      const acc = await access({ id: u.id });
      if (!botReady() && !acc.admin && !config.ADMIN_USER_IDS.includes(u.id)) return reply.redirect('/?error=offline');
      if (!acc.member && !acc.admin) return reply.redirect('/?error=not-member');
      // Only people who are let in are stored.
      upsertUser(u);
      reply.setCookie(COOKIE, createSession(u.id), cookieOpts).redirect(pathOf(next));
    } catch (e) {
      req.log.warn(e.message);
      reply.redirect('/?error=login');
    }
  });

  app.post('/api/auth/logout', async (req, reply) => {
    if (req.cookies[COOKIE]) destroySession(req.cookies[COOKIE]);
    reply.clearCookie(COOKIE, clearOpts).send({ ok: true });
  });

  // Developer machine only (NODE_ENV=development and DEV_LOGIN=1): sign in without Discord.
  if (config.devLogin) {
    app.get('/api/dev/login', async (req, reply) => {
      const who = DEV_USERS[req.query.as] ?? DEV_USERS.admin;
      upsertUser({ id: who.id, username: who.username, avatar: null });
      reply.setCookie(COOKIE, createSession(who.id), cookieOpts).redirect('/');
    });
  }
}
