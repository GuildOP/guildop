import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { all, get } from './db.js';
import { config } from './config.js';
import { guildSummary } from './discord.js';
import { LOCALES, languages } from './locales.js';
import { policy } from './privacy.js';
import { docsIn } from './routes/docs.js';
import { siteSettings } from './settings.js';
import { inLanguage, localesOf } from './translations.js';

// What search engines and link previews read. The website is drawn in the browser, so the server writes the title, the
// description, the language and the links to the other languages in the page before it is sent. An address without a
// prefix is in the language of the site: /p/rules. The others have theirs in front: /de/p/rules.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The blocks of a page (see web/src/blocks.jsx): their titles and texts.
const wordsOf = (line) => { try { const b = JSON.parse(line); return [b, ...(Array.isArray(b.items) ? b.items : [])].flatMap((x) => [x?.title, x?.text, x?.q, x?.a]).filter((x) => typeof x === 'string' && x).map((x) => (/[.!?。！？]$/.test(x) ? x : `${x}.`)).join(' '); } catch { return ' '; } };
const plain = (md) => String(md ?? '').replace(/^```guildop\r?\n(.+)\r?\n```$/gm, (_, line) => wordsOf(line)).replace(/```[\s\S]*?```/g, ' ').replace(/^#+ .*$/gm, ' ').replace(/^\s*(\|.*\||[-*_]{3,})\s*$/gm, ' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*(?:[-*+>]|\d+\.)\s+/gm, '').replace(/[*`~]|__/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n = 160) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

// "/de/p/rules" -> { lang: 'de', path: '/p/rules', prefix: 'de' }
export function splitPath(path) {
  const [, first = '', rest = ''] = /^\/([^/]*)(.*)$/.exec(path) ?? [];
  const lang = LOCALES.find((l) => l.toLowerCase() === first.toLowerCase());
  // Slashes in front of the rest would make it the address of another website.
  return lang ? { lang, prefix: first, path: `/${rest.replace(/^[\\/]+/, '')}` } : { lang: siteSettings().locale, prefix: '', path };
}
export const baseOf = (lang) => (lang === siteSettings().locale ? '' : `/${lang}`);
const urlOf = (lang, path) => config.PUBLIC_URL + (baseOf(lang) + path).replace(/(.)\/$/, '$1');

// One address of the site in one language: { title, description, locales, index, status, image, type }.
function describe(path, lang) {
  const s = inLanguage('site', 0, lang, siteSettings());
  const words = languages.get(lang).site;
  const about = s.description || s.tagline;
  const locales = localesOf('site', 0);
  const page = (title, more = {}) => ({ title: `${title} · ${s.name}`, heading: title, description: about, locales, index: true, status: 200, type: 'website', ...more });
  const gone = page(words.notFound, { index: false, status: 404 });
  const [, area = '', slug, deeper] = path.replace(/\/+$/, '').split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  if (area === 't' && slug && deeper) return page(s.name, { index: false }); // a kept conversation: private
  if (deeper !== undefined && area !== 'admin') return gone;
  switch (area) {
    case '': return page(s.name, { title: s.tagline ? `${s.name} · ${s.tagline}` : s.name });
    case 'news': {
      if (!slug) return page(s.newsName || words.news);
      const row = get('SELECT id, title, excerpt, body, cover FROM posts WHERE slug = ? AND published = 1', slug);
      if (!row) return gone;
      const p = inLanguage('post', row.id, lang, row);
      return page(p.title, { description: clip(p.excerpt || plain(p.body)) || about, locales: localesOf('post', row.id), image: p.cover, type: 'article' });
    }
    case 'p': {
      const row = slug && get('SELECT id, title, body, link FROM pages WHERE slug = ? AND published = 1', slug);
      if (slug === 'privacy') { const p = policy(lang); return page(p.title, { description: clip(plain(p.body)) }); }
      if (!row || row.link) return gone;
      const p = inLanguage('page', row.id, lang, row);
      return page(p.title, { description: clip(plain(p.body)) || about, locales: localesOf('page', row.id) });
    }
    case 'docs': {
      if (!config.SHOW_DOCS) return gone;
      const list = docsIn(lang);
      const doc = slug ? list.find((d) => d.slug === slug) : list[0];
      return doc ? page(doc.title, { description: clip(plain(doc.body)) || about, locales: [siteSettings().locale, ...doc.locales.filter((l) => l !== siteSettings().locale && LOCALES.includes(l))] }) : gone;
    }
    case 'feed': { const f = get("SELECT title FROM feeds WHERE id = ? AND placement = 'page'", Number(slug) || 0); return f ? page(f.title) : gone; }
    case 'staff': return slug ? gone : page(s.staffName || words.staff, { index: s.staffPublic });
    case 'members': return page(words.members, { index: s.membersPublic && !slug });
    case 'leaderboard': return slug ? gone : page(words.leaderboard, { index: s.membersPublic });
    case 'me': case 'admin': return page(words[area === 'me' ? 'settings' : 'admin'], { index: false });
    default: return gone;
  }
}

const alternates = (d, path, tag) => (d.locales.length < 2 ? '' : [...d.locales.map((l) => [l, urlOf(l, path)]), ['x-default', urlOf(d.locales[0], path)]].map(([l, url]) => tag(l, esc(url))).join(''));

// The built index.html with its head filled in.
export function pageWriter(dist) {
  const shell = readFileSync(resolve(dist, 'index.html'), 'utf8');
  return (path, lang) => {
    const d = describe(path, lang);
    const guild = guildSummary(config.mainGuild);
    // A page that is not translated is the same as the usual one: search engines are sent there.
    const canonical = urlOf(d.locales.includes(lang) ? lang : siteSettings().locale, path);
    const image = d.image || guild.banner || guild.icon;
    const og = [['og:type', d.type], ['og:site_name', siteSettings().name], ['og:title', d.heading], ['og:description', d.description], ['og:url', canonical], ['og:locale', lang.replace('-', '_')], ...(image ? [['og:image', image]] : [])];
    const head = [
      `<title>${esc(d.title)}</title>`,
      `<meta name="description" content="${esc(d.description)}" />`,
      d.index ? `<link rel="canonical" href="${esc(canonical)}" />${alternates(d, path, (l, url) => `<link rel="alternate" hreflang="${l}" href="${url}" />`)}` : '<meta name="robots" content="noindex" />',
      ...og.filter(([, v]) => v).map(([k, v]) => `<meta property="${k}" content="${esc(v)}" />`),
      `<meta name="twitter:card" content="${d.image || guild.banner ? 'summary_large_image' : 'summary'}" />`,
    ].join('\n    ');
    const links = d.index ? all("SELECT id, slug, title FROM pages WHERE published = 1 AND link = '' ORDER BY position, title").map((p) => `<li><a href="${baseOf(lang)}/p/${esc(p.slug)}">${esc(inLanguage('page', p.id, lang, p).title)}</a></li>`).join('') : '';
    const html = shell
      .replace(/<html[^>]*>/, () => `<html lang="${lang}" dir="${languages.get(lang).dir}" data-base="${baseOf(lang)}">`)
      .replace(/<title>[^<]*<\/title>/, () => head)
      .replace('<div id="root"></div>', () => `<div id="root"></div>\n    <noscript><h1>${esc(d.heading)}</h1><p>${esc(d.description)}</p>${links && `<ul>${links}</ul>`}</noscript>`);
    return { html, status: d.status };
  };
}

export function sitemap() {
  const s = siteSettings();
  const paths = ['/', ...(get('SELECT 1 FROM posts WHERE published = 1') ? ['/news'] : []), ...(s.staffPublic ? ['/staff'] : []), ...(s.membersPublic ? ['/members', '/leaderboard'] : []), '/p/privacy',
    ...all("SELECT slug FROM pages WHERE published = 1 AND link = '' AND slug != 'privacy' ORDER BY position, title").map((p) => `/p/${p.slug}`),
    ...all('SELECT slug FROM posts WHERE published = 1 ORDER BY published_at DESC LIMIT 2000').map((p) => `/news/${p.slug}`),
    ...(config.SHOW_DOCS ? docsIn(s.locale) : []).map((d) => `/docs/${d.slug}`)];
  const urls = paths.flatMap((path) => {
    const d = describe(path, s.locale);
    return d.locales.map((l) => `<url><loc>${esc(urlOf(l, path))}</loc>${alternates(d, path, (code, url) => `<xhtml:link rel="alternate" hreflang="${code}" href="${url}"/>`)}</url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

// /api/ stays open: a search engine needs it to draw the pages.
export const robots = () => `User-agent: *\nDisallow: /admin\nDisallow: /*/admin\nDisallow: /me$\nDisallow: /*/me$\n\nSitemap: ${config.PUBLIC_URL}/sitemap.xml\n`;
