import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, config } from '../config.js';
import { langOf } from '../translations.js';

// The documentation is markdown in docs/site: "02-commands.md" in English, "02-commands.fr.md" in French, and so on
// for any language of locales/. The number sets the order, the first "# Title" line is the page title, and a page
// that is missing in a language is shown in English.
const DIR = resolve(ROOT, 'docs/site');

export function docsIn(lang) {
  const bySlug = new Map();
  for (const f of readdirSync(DIR)) {
    const m = f.match(/^(\d+)-([a-z0-9-]+?)(?:\.([a-zA-Z-]+))?\.md$/);
    if (!m) continue;
    const entry = bySlug.get(m[2]) ?? { slug: m[2], order: Number(m[1]), files: {} };
    entry.files[m[3] ?? 'en'] = f;
    bySlug.set(m[2], entry);
  }
  return [...bySlug.values()].sort((a, b) => a.order - b.order).map((e) => {
    const body = readFileSync(resolve(DIR, e.files[lang] ?? e.files.en), 'utf8');
    return { slug: e.slug, title: body.match(/^#\s+(.+)$/m)?.[1] ?? e.slug, body, locales: Object.keys(e.files) };
  });
}

export default async function docsRoutes(app) {
  if (!config.SHOW_DOCS) return;
  app.get('/api/docs', async (req) => docsIn(langOf(req.query)).map(({ slug, title }) => ({ slug, title })));
  app.get('/api/docs/:slug', async (req, reply) => {
    const doc = docsIn(langOf(req.query)).find((d) => d.slug === req.params.slug);
    return doc ? { slug: doc.slug, title: doc.title, body: doc.body } : reply.code(404).send({ error: 'not_found' });
  });
}
