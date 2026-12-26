import { createHmac, timingSafeEqual } from 'node:crypto';
import { Routes } from 'discord.js';
import { config } from '../config.js';
import { rest } from '../discord.js';
import { renderEvent } from '../github.js';
import { getSetting, setSetting } from '../settings.js';

// The commits already posted. The same commit pushed to a second branch, or merged later, is not news.
// (GitHub's own "distinct" flag is false on both sides when two branches are pushed together.)
const KEEP = 500;
const posted = () => getSetting('githubPosted') ?? [];

// POST /api/github/webhook. GitHub signs the exact bytes with GITHUB_WEBHOOK_SECRET, so the raw body is kept.
export default async function githubRoutes(app) {
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (req, body, done) => {
    req.rawBody = body;
    try {
      done(null, JSON.parse(body.toString('utf8')));
    } catch (err) {
      err.statusCode = 400;
      done(err);
    }
  });

  app.post('/api/github/webhook', async (req, reply) => {
    const { GITHUB_WEBHOOK_SECRET: secret } = config;
    if (!secret) return reply.code(404).send({ error: 'not_configured' });

    const expected = Buffer.from(`sha256=${createHmac('sha256', secret).update(req.rawBody ?? '').digest('hex')}`);
    const given = Buffer.from(String(req.headers['x-hub-signature-256'] ?? ''));
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return reply.code(401).send({ error: 'bad_signature' });

    const event = req.headers['x-github-event'];
    if (event === 'ping') return { ok: true };

    const commits = event === 'push' ? (req.body.commits ?? []).filter((c) => !posted().includes(c.id)) : [];
    const out = renderEvent(event, event === 'push' ? { ...req.body, commits } : req.body);
    if (!out) return reply.code(204).send();
    const channel = out.target === 'releases' ? config.GITHUB_RELEASES_CHANNEL_ID || config.GITHUB_CHANGELOG_CHANNEL_ID : config.GITHUB_CHANGELOG_CHANNEL_ID;
    if (!channel) return reply.code(204).send();
    // Noted before posting: the other branch arrives within a second. Taken back if Discord refuses, so GitHub can send it again.
    const ids = commits.map((c) => c.id);
    setSetting('githubPosted', [...posted(), ...ids].slice(-KEEP));
    try {
      await rest.post(Routes.channelMessages(channel), { body: out.body });
    } catch (err) {
      setSetting('githubPosted', posted().filter((id) => !ids.includes(id)));
      throw err;
    }
    return { ok: true };
  });
}
