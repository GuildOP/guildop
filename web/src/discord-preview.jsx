import { Fragment, createContext, useContext } from 'react';
import { useApp } from './app.jsx';
import { EmbedCard } from './embed-preview.jsx';

// Draws a Discord message from the same data that is sent to Discord: text, embeds and Components V2. It is a
// picture: buttons and menus do nothing. Text becomes React elements, never HTML.
const Names = createContext({});
const TWEMOJI = /<a?:(\w+):(\d{17,20})>/;

const ago = (sec, locale) => {
  const d = sec - Date.now() / 1000;
  const [n, unit] = Math.abs(d) >= 86400 ? [d / 86400, 'day'] : Math.abs(d) >= 3600 ? [d / 3600, 'hour'] : Math.abs(d) >= 60 ? [d / 60, 'minute'] : [d, 'second'];
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(Math.round(n), unit);
};
const time = (sec, style, locale) => (style === 'R' ? ago(sec, locale)
  : new Date(sec * 1000).toLocaleString(locale, { t: { timeStyle: 'short' }, T: { timeStyle: 'medium' }, d: { dateStyle: 'short' }, D: { dateStyle: 'long' }, F: { dateStyle: 'full', timeStyle: 'short' } }[style] ?? { dateStyle: 'long', timeStyle: 'short' }));

// One line of Discord markdown. The first pattern that matches splits the text; the rest is read again.
const INLINE = [
  [/`([^`]+)`/, (m) => <code>{m[1]}</code>],
  [/\*\*([\s\S]+?)\*\*/, (m, go) => <strong>{go(m[1])}</strong>],
  [/__([\s\S]+?)__/, (m, go) => <u>{go(m[1])}</u>],
  [/~~([\s\S]+?)~~/, (m, go) => <del>{go(m[1])}</del>],
  [/\*([^*\n]+)\*/, (m, go) => <em>{go(m[1])}</em>],
  [/\|\|([\s\S]+?)\|\|/, (m, go) => <span className="dp-spoiler">{go(m[1])}</span>],
  [/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/, (m, go) => <span className="dp-link">{go(m[1])}</span>],
  [TWEMOJI, (m) => <img className="dp-emoji" src={`https://cdn.discordapp.com/emojis/${m[2]}.webp?size=48`} alt={`:${m[1]}:`} />],
  [/<@!?(\d+)>/, (m, go, n) => <span className="dp-mention">@{n.user?.(m[1]) ?? 'member'}</span>],
  [/<@&(\d+)>/, (m, go, n) => { const r = n.role?.(m[1]); return <span className="dp-mention" style={r?.color && r.color !== '#000000' ? { color: r.color } : undefined}>@{r?.name ?? 'role'}</span>; }],
  [/<#(\d+)>/, (m, go, n) => <span className="dp-mention">#{n.channel?.(m[1]) ?? 'channel'}</span>],
  [/<t:(\d+)(?::(\w))?>/, (m, go, n) => <span className="dp-time">{time(Number(m[1]), m[2], n.locale)}</span>],
  [/https?:\/\/[^\s<]+/, (m) => <span className="dp-link">{m[0]}</span>],
];
function inline(text, names) {
  let best = null;
  for (const [re, make] of INLINE) { const m = re.exec(text); if (m && (!best || m.index < best.m.index)) best = { m, make }; }
  if (!best) return text;
  const { m, make } = best;
  return <>{text.slice(0, m.index)}{make(m, (t) => inline(t, names), names)}{inline(text.slice(m.index + m[0].length), names)}</>;
}

function Text({ children }) {
  const names = useContext(Names);
  const out = [];
  for (const [n, chunk] of String(children).split(/(```[\s\S]*?```)/).entries()) {
    if (chunk.startsWith('```')) { out.push(<pre key={n}>{chunk.replace(/^```\w*\n?|\n?```$/g, '')}</pre>); continue; }
    for (const [k, line] of chunk.split('\n').entries()) {
      const key = `${n}.${k}`;
      const head = /^(#{1,3})\s+(.*)/.exec(line);
      if (head) out.push(<div key={key} className={`dp-h${head[1].length}`}>{inline(head[2], names)}</div>);
      else if (line.startsWith('-# ')) out.push(<div key={key} className="dp-small">{inline(line.slice(3), names)}</div>);
      else if (/^> /.test(line)) out.push(<blockquote key={key}>{inline(line.slice(2), names)}</blockquote>);
      else if (/^\s*[-*] /.test(line)) out.push(<div key={key} className="dp-li">{inline(line.replace(/^\s*[-*] /, ''), names)}</div>);
      else out.push(<div key={key}>{line ? inline(line, names) : '\u00a0'}</div>);
    }
  }
  return <div className="dp-text">{out}</div>;
}

// A text on its own, outside of a preview. names: { users, roles, channels }, each { id: name }.
export function DiscordText({ names, children }) {
  const { locale } = useApp();
  return <Names.Provider value={{ locale, user: (id) => names.users[id], role: (id) => names.roles[id] && { name: names.roles[id] }, channel: (id) => names.channels[id] }}><Text>{children}</Text></Names.Provider>;
}

const Emoji = ({ e }) => (!e ? null : e.id ? <img className="dp-emoji" src={`https://cdn.discordapp.com/emojis/${e.id}.webp?size=48`} alt="" /> : <span aria-hidden="true">{e.name}</span>);
const STYLE = { 1: 'blue', 2: 'grey', 3: 'green', 4: 'red', 5: 'grey' };

function Component({ c }) {
  const names = useContext(Names);
  const kids = (list) => (list ?? []).map((x, n) => <Component key={n} c={x} />);
  switch (c.type) {
    case 1: return <div className="dp-row">{kids(c.components)}</div>;
    case 2: return <span className={`dp-btn ${STYLE[c.style] ?? 'grey'}${c.disabled ? ' off' : ''}`}><Emoji e={c.emoji} />{c.label}{c.style === 5 && ' ↗'}</span>;
    case 3: case 5: case 6: case 7: case 8: return (
      <div className="dp-menu"><span>{c.placeholder ?? names.choose}</span><b aria-hidden="true">⌄</b>
        {c.options?.length > 0 && <ul>{c.options.slice(0, 6).map((o) => <li key={o.value}><Emoji e={o.emoji} /><span>{o.label}{o.description && <small>{o.description}</small>}</span></li>)}</ul>}
      </div>);
    case 9: return <div className="dp-section"><div>{kids(c.components)}</div>{c.accessory && <Component c={c.accessory} />}</div>;
    case 10: return <Text>{c.content}</Text>;
    case 11: return <img className="dp-thumb" src={c.media?.url} alt={c.description ?? ''} />;
    case 12: return <div className={`dp-gallery n${Math.min(c.items?.length ?? 1, 3)}`}>{c.items?.map((m, n) => <img key={n} src={m.media?.url} alt={m.description ?? ''} />)}</div>;
    case 14: return <hr className={c.divider === false ? 'blank' : ''} />;
    case 17: return <div className="dp-card" style={{ borderLeftColor: c.accent_color == null ? '#4e5058' : `#${c.accent_color.toString(16).padStart(6, '0')}` }}>{kids(c.components)}</div>;
    case 24: return <div className="dp-fold">{c.items?.map((it, n) => <details key={n} open={it.expanded}><summary>{it.label}{it.description && <small>{it.description}</small>}</summary><div>{kids(it.components)}</div></details>)}</div>;
    case 25: return <span className="dp-btn grey" title={c.groups?.flatMap((g) => g.items ?? []).map((x) => x.label).join(', ')}>⋯</span>;
    default: return null;
  }
}

const hex = (n) => (n == null ? null : `#${n.toString(16).padStart(6, '0')}`);
const embedOf = (e) => ({ ...e, color: hex(e.color), image: e.image?.url, thumbnail: e.thumbnail?.url, author: e.author && { name: e.author.name, iconUrl: e.author.icon_url }, footer: e.footer && { text: e.footer.text, iconUrl: e.footer.icon_url } });

// messages: [{ label, content, embeds, components } | { label, note }]
export function DiscordPreview({ messages, meta }) {
  const { L, locale } = useApp();
  const names = {
    locale, choose: L('Choose'),
    user: (id) => meta.names?.[id], role: (id) => meta.roles.find((r) => r.id === id),
    channel: (id) => (meta.channels.find((c) => c.id === id) ?? meta.voice?.find((c) => c.id === id))?.name,
  };
  return (
    <Names.Provider value={names}>
      {messages.map((m, n) => (
        <Fragment key={n}>
          <div className="dp-label">{L(m.label)}</div>
          {m.note ? <p className="dp-note">{m.note}</p> : (
            <div className="dc-msg">
              <img className="dc-avatar" src={meta.bot?.avatar ?? 'https://cdn.discordapp.com/embed/avatars/0.png'} alt="" />
              <div className="dc-body">
                <div className="dc-head"><strong>{meta.bot?.name ?? 'Bot'}</strong><span className="dc-badge">APP</span></div>
                {m.content && <Text>{m.content}</Text>}
                {m.embeds?.map((e, k) => <EmbedCard key={k} e={embedOf(e)} />)}
                {m.components?.map((c, k) => <Component key={k} c={c} />)}
              </div>
            </div>
          )}
        </Fragment>
      ))}
    </Names.Provider>
  );
}
