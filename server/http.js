import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { ZodError } from 'zod';
import { ROOT, config } from './config.js';
import { clientIp } from './net.js';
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
import privacyRoutes from './routes/privacy.js';
import ticketRoutes from './routes/tickets.js';
import { baseOf, pageWriter, robots, sitemap, splitPath } from './seo.js';

const CSP = "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

const ORIGIN = new URL(config.PUBLIC_URL).origin;
const HTTPS = ORIGIN.startsWith('https:');

export async function buildApp() {
  const app = Fastify({ logger: { level: config.dev ? 'info' : 'warn' }, trustProxy: 'loopback', bodyLimit: 512 * 1024 });
  await app.register(cookie);
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute', keyGenerator: clientIp });

  app.decorateRequest('user', null);
  app.decorateRequest('acc', null);
  app.decorateRequest('access', null);

  app.addHook('onRequest', async (req, reply) => {
    req.user = userFromToken(req.cookies?.[COOKIE]);
    let cached;
    req.access = () => (cached ??= access(req.user));
    // CSRF: a write must prove it comes from our own site. Browsers always send at least one of these headers.
    // The GitHub webhook has no browser behind it: its signature is the proof.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !config.dev && req.routeOptions.url !== '/api/github/webhook') {
      const { origin } = req.headers;
      if (origin ? origin !== ORIGIN : req.headers['sec-fetch-site'] !== 'same-origin') return reply.code(403).send({ error: 'bad_origin' });
    }
  });
  app.addHook('onSend', async (req, reply, payload) => {
    reply.header('Content-Security-Policy', CSP).header('X-Content-Type-Options', 'nosniff').header('Referrer-Policy', 'same-origin').header('X-Frame-Options', 'DENY')
      .header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()').header('Cross-Origin-Opener-Policy', 'same-origin');
    if (HTTPS) reply.header('Strict-Transport-Security', 'max-age=31536000');
    if (req.url.startsWith('/api/')) { if (!reply.hasHeader('Cache-Control')) reply.header('Cache-Control', 'no-store'); }
    else if (req.url.startsWith('/assets/') && reply.statusCode === 200) reply.header('Cache-Control', 'public, max-age=31536000, immutable');
    return payload;
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) return reply.code(400).send({ error: 'invalid', issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message, code: i.code, min: i.minimum, max: i.maximum, origin: i.origin })) });
    if (err.statusCode && err.statusCode < 500) return reply.code(err.statusCode).send({ error: err.code ?? 'error', message: err.message });
    req.log.error(err);
    reply.code(500).send({ error: 'server' });
  });

  for (const r of [publicRoutes, authRoutes, accountRoutes, memberRoutes, staffRoutes, feedRoutes, embedRoutes, storeRoutes, docsRoutes, githubRoutes, adminRoutes, privacyRoutes, ticketRoutes]) await app.register(r);

  const dist = resolve(ROOT, 'web/dist');
  if (existsSync(dist)) {
    await app.register(fastifyStatic, { root: dist, wildcard: false, index: false, globIgnore: ['index.html'] });
    const write = pageWriter(dist);
    const page = (req, reply) => {
      const at = req.url.search(/[?#]/);
      const query = at < 0 ? '' : req.url.slice(at);
      const { lang, prefix, path } = splitPath(at < 0 ? req.url : req.url.slice(0, at));
      // One address per page: the language of the site has no prefix, and "/pt-br" is written "/pt-BR".
      if (prefix && `/${prefix}` !== baseOf(lang)) return reply.redirect(`${baseOf(lang)}${path}${query}`, 302);
      const { html, status } = write(path, lang);
      return reply.code(status).header('Cache-Control', 'no-cache').type('text/html; charset=utf-8').send(html);
    };
    app.get('/', page);
    app.get('/robots.txt', (req, reply) => reply.type('text/plain; charset=utf-8').send(robots()));
    app.get('/sitemap.xml', (req, reply) => reply.type('application/xml; charset=utf-8').send(sitemap()));
    app.setNotFoundHandler((req, reply) => (/^\/(api|assets)\//.test(req.url) ? reply.code(404).send({ error: 'not_found' }) : page(req, reply)));
  } else {
    app.setNotFoundHandler((req, reply) => reply.code(404).send({ error: 'not_found', hint: 'The website is not built. Run: npm run build' }));
  }
  return app;
}
