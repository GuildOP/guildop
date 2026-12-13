import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { ZodError } from 'zod';
import { ROOT, config } from './config.js';
import { COOKIE, access, userFromToken } from './auth.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import accountRoutes from './routes/account.js';
import memberRoutes from './routes/members.js';
import staffRoutes from './routes/staff.js';
import feedRoutes from './routes/feeds.js';
import embedRoutes from './routes/embeds.js';
import storeRoutes from './routes/store.js';
import docsRoutes from './routes/docs.js';
import githubRoutes from './routes/github.js';
import adminRoutes from './routes/admin.js';

const CSP = "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

export async function buildApp() {
  const app = Fastify({ logger: { level: config.dev ? 'info' : 'warn' }, trustProxy: true, bodyLimit: 512 * 1024 });
  await app.register(cookie);
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute' });

  app.decorateRequest('user', null);
  app.decorateRequest('acc', null);
  app.decorateRequest('access', null);

  app.addHook('onRequest', async (req, reply) => {
    req.user = userFromToken(req.cookies?.[COOKIE]);
    let cached;
    req.access = () => (cached ??= access(req.user));
    // CSRF: a write must come from our own site.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin && origin !== config.PUBLIC_URL && !config.dev) return reply.code(403).send({ error: 'bad_origin' });
    }
  });
  app.addHook('onSend', async (req, reply, payload) => {
    reply.header('Content-Security-Policy', CSP).header('X-Content-Type-Options', 'nosniff').header('Referrer-Policy', 'same-origin').header('X-Frame-Options', 'DENY');
    if (req.url.startsWith('/api/')) reply.header('Cache-Control', 'no-store');
    else if (req.url.startsWith('/assets/')) reply.header('Cache-Control', 'public, max-age=31536000, immutable');
    return payload;
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) return reply.code(400).send({ error: 'invalid', issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) });
    if (err.statusCode && err.statusCode < 500) return reply.code(err.statusCode).send({ error: err.code ?? 'error', message: err.message });
    req.log.error(err);
    reply.code(500).send({ error: 'server' });
  });

  for (const r of [publicRoutes, authRoutes, accountRoutes, memberRoutes, staffRoutes, feedRoutes, embedRoutes, storeRoutes, docsRoutes, githubRoutes, adminRoutes]) await app.register(r);

  const dist = resolve(ROOT, 'web/dist');
  if (existsSync(dist)) {
    await app.register(fastifyStatic, { root: dist, wildcard: false });
    app.setNotFoundHandler((req, reply) => (req.url.startsWith('/api/') ? reply.code(404).send({ error: 'not_found' }) : reply.sendFile('index.html')));
  } else {
    app.setNotFoundHandler((req, reply) => reply.code(404).send({ error: 'not_found', hint: 'The website is not built. Run: npm run build' }));
  }
  return app;
}
