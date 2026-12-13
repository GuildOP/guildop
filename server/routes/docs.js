import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../config.js';

// The documentation is markdown in docs/site: "02-commands.md" in English and "02-commands.fr.md" in French.
// The number sets the order, the first "# Title" line is the page title, a missing French page falls back to English.
const DIR = resolve(ROOT, 'docs/site');

function load(lang) {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
  const bySlug = new Map();
  for (const f of files) {
    const m = f.match(/^(\d+)-([a-z0-9-]+?)(\.fr)?\.md$/);
    if (!m) continue;
    const [, order, slug, fr] = m;
    const entry = bySlug.get(slug) ?? { slug, order: Number(order) };
    entry[fr ? 'fr' : 'en'] = f;
    bySlug.set(slug, entry);
  }
  return [...bySlug.values()].sort((a, b) => a.order - b.order).map((e) => {
    const body = readFileSync(resolve(DIR, (lang === 'fr' && e.fr) || e.en), 'utf8');
    return { slug: e.slug, title: body.match(/^#\s+(.+)$/m)?.[1] ?? e.slug, body };
  });
}

export default async function docsRoutes(app) {
  const lang = (q) => (q.lang === 'fr' ? 'fr' : 'en');
  app.get('/api/docs', async (req) => load(lang(req.query)).map(({ slug, title }) => ({ slug, title })));
  app.get('/api/docs/:slug', async (req, reply) => {
    const doc = load(lang(req.query)).find((d) => d.slug === req.params.slug);
    return doc ?? reply.code(404).send({ error: 'not_found' });
  });
}
