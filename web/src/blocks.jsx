import { useApp } from './app.jsx';
import { Icon } from './icons.jsx';
import { Markdown } from './ui.jsx';

// A page is Markdown. A block (banner, cards, pictures…) is one fenced line of JSON inside it, so a page without any
// block is what it always was, and search and translations keep working on one text.
//   ```guildop
//   {"type":"buttons","items":[{"label":"Store","url":"https://…"}]}
//   ```
const FENCE = /^```guildop\n(.+)\n```$/gm;

export function parseBlocks(body) {
  const out = [];
  let at = 0;
  const text = (s) => { if (s.trim()) out.push({ type: 'text', text: s.trim() }); };
  for (const m of body.replaceAll('\r\n', '\n').matchAll(FENCE)) {
    let b;
    try { b = JSON.parse(m[1]); } catch { continue; } // not one of ours: it stays a block of code
    if (!(b?.type in VIEWS)) continue;
    text(m.input.slice(at, m.index));
    out.push(b);
    at = m.index + m[0].length;
  }
  text(body.replaceAll('\r\n', '\n').slice(at));
  return out;
}
export const writeBlocks = (blocks) => blocks.map((b) => (b.type === 'text' ? b.text : `\`\`\`guildop\n${JSON.stringify(b)}\n\`\`\``)).join('\n\n');

// What an admin typed as an address: another site, an email, or a page of this one. Anything else is not a link.
export const goodUrl = (u) => (typeof u === 'string' && (/^(https?:\/\/|mailto:)\S+$/i.test(u) || /^\/(?![/\\])\S*$/.test(u)) ? u : null);
const goodImage = (u) => (typeof u === 'string' && /^https:\/\/\S+$/i.test(u) ? u : null);
const list = (x) => (Array.isArray(x) ? x.filter((i) => i && typeof i === 'object') : []);

// draft: in the editor, a button without its link is shown too, faded.
function Button({ url, draft, className = 'btn primary', children }) {
  const { inLanguage, locale } = useApp();
  const to = goodUrl(url);
  if (!children) return null;
  if (!to) return draft ? <span className={`${className} no-link`}>{children}</span> : null;
  // A page of this site opens in the language of the reader.
  return to.startsWith('/') ? <a className={className} href={inLanguage(locale, to)}>{children}</a> : <a className={className} href={to} target="_blank" rel="noopener noreferrer nofollow">{children}</a>;
}
const Picture = ({ src, alt = '', ...p }) => (goodImage(src) ? <img src={src} alt={alt} loading="lazy" {...p} /> : null);

const VIEWS = {
  text: ({ b }) => <Markdown>{b.text ?? ''}</Markdown>,
  banner: ({ b, draft }) => (
    <section className={`bk-banner${goodImage(b.image) ? ' has-image' : ''}`}>
      <Picture src={b.image} />
      <div>{b.title && <h2>{b.title}</h2>}{b.text && <p>{b.text}</p>}<Button url={b.url} draft={draft} className="btn primary big">{b.label}</Button></div>
    </section>
  ),
  cards: ({ b, draft }) => (
    <div className="bk-cards">{list(b.items).map((c, n) => (
      <article key={c.k ?? n} className="card">
        <Picture src={c.image} />
        <div className="bk-card"><h3>{c.title}{c.price && <span className="bk-price">{c.price}</span>}</h3>{c.text && <p>{c.text}</p>}<Button url={c.url} draft={draft}>{c.label}</Button></div>
      </article>
    ))}</div>
  ),
  buttons: ({ b, draft }) => <div className={`bk-buttons${b.wide ? ' wide' : ''}`}>{list(b.items).map((x, n) => <Button key={x.k ?? n} url={x.url} draft={draft} className={n || b.wide ? 'btn big' : 'btn primary big'}>{x.label}</Button>)}</div>,
  pictures: ({ b }) => <div className="bk-pictures">{list(b.items).filter((x) => goodImage(x.image)).map((x, n) => <a key={x.k ?? n} href={x.image} target="_blank" rel="noopener noreferrer"><Picture src={x.image} alt={x.alt} /></a>)}</div>,
  faq: ({ b }) => <div className="bk-faq">{list(b.items).filter((x) => x.q).map((x, n) => <details key={x.k ?? n}><summary>{x.q}</summary><Markdown>{x.a ?? ''}</Markdown></details>)}</div>,
  // A picture that opens the video on its own site: nothing of that site watches the visitors of this one.
  video: ({ b }) => {
    const id = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/.exec(b.url ?? '')?.[1];
    const image = goodImage(b.image) ?? (id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    return goodUrl(b.url) ? <a className="bk-video" href={b.url} target="_blank" rel="noopener noreferrer nofollow"><Picture src={image} /><span className="bk-play" aria-hidden="true">▶</span><strong>{b.title || b.url}</strong></a> : null;
  },
  notice: ({ b }) => <div className={`bk-notice ${['good', 'warning'].includes(b.tone) ? b.tone : 'info'}`}><Markdown>{b.text ?? ''}</Markdown></div>,
  discord: ({ b, draft }) => <Discord b={b} draft={draft} />,
};

function Discord({ b, draft }) {
  const { site, t } = useApp();
  const { settings, guild } = site;
  if (!settings.inviteUrl && !draft) return null;
  return (
    <section className="bk-discord card">
      {guild.icon ? <img src={guild.icon} alt="" width="56" height="56" /> : <span className="brand-fallback"><Icon name="message" /></span>}
      <div><strong>{b.title || settings.name}</strong>{b.text && <p>{b.text}</p>}</div>
      <Button url={settings.inviteUrl} draft={draft} className="btn success big">{settings.inviteLabel || t('joinDiscord')}</Button>
    </section>
  );
}

export function Blocks({ body, blocks = parseBlocks(body ?? ''), draft }) {
  return <div className="blocks">{blocks.map((b, n) => { const View = VIEWS[b.type]; return <View key={b.k ?? n} b={b} draft={draft} />; })}</div>;
}
