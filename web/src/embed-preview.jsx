import ReactMarkdown from 'react-markdown';
import { useApp } from './app.jsx';

// Discord-flavoured markdown: the subset Discord renders inside messages and embeds.
const ALLOWED = ['p', 'strong', 'em', 'del', 'code', 'pre', 'a', 'ul', 'ol', 'li', 'blockquote', 'br', 'h1', 'h2', 'h3'];
export const Md = ({ children }) => (
  <ReactMarkdown allowedElements={ALLOWED} unwrapDisallowed components={{ a: (p) => <a {...p} target="_blank" rel="noopener noreferrer nofollow" /> }}>{children}</ReactMarkdown>
);

// One embed card, used by the editor preview and by channel feeds on the site.
export function EmbedCard({ e }) {
  const color = e.color && e.color !== '#000000' ? e.color : '#1e1f22';
  const fields = e.fields ?? [];
  return (
    <div className="dc-embed" style={{ borderLeftColor: color }}>
      <div className="dc-embed-main">
        {e.author && (typeof e.author === 'string' ? e.author : e.author.name) && (
          <div className="dc-author">
            {e.author.iconUrl && <img src={e.author.iconUrl} alt="" />}
            <span>{typeof e.author === 'string' ? e.author : e.author.name}</span>
          </div>
        )}
        {e.title && <div className="dc-title">{e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer nofollow">{e.title}</a> : e.title}</div>}
        {e.description && <div className="dc-desc"><Md>{e.description}</Md></div>}
        {fields.length > 0 && (
          <div className="dc-fields">
            {fields.map((f, i) => (
              <div key={i} className={f.inline ? 'dc-field inline' : 'dc-field'}>
                <div className="dc-fname">{f.name}</div>
                <div className="dc-fvalue"><Md>{f.value}</Md></div>
              </div>
            ))}
          </div>
        )}
        {e.image && <img className="dc-image" src={e.image} alt="" />}
        {(e.footer?.text || typeof e.footer === 'string' || e.timestamp) && (
          <div className="dc-footer">
            {e.footer?.iconUrl && <img src={e.footer.iconUrl} alt="" />}
            <span>{[typeof e.footer === 'string' ? e.footer : e.footer?.text, e.timestamp && 'Today'].filter(Boolean).join(' • ')}</span>
          </div>
        )}
      </div>
      {e.thumbnail && <img className="dc-thumb" src={e.thumbnail} alt="" />}
    </div>
  );
}

// A full bot message as Discord shows it: name, text, embeds, link buttons.
export function MessagePreview({ payload, botName, botAvatar }) {
  const { t } = useApp();
  return (
    <div className="dc-msg">
      <img className="dc-avatar" src={botAvatar} alt="" />
      <div className="dc-body">
        <div className="dc-head"><strong>{botName}</strong><span className="dc-badge">BOT</span><span className="dc-time">{t('embedToday')}</span></div>
        {payload.content && <div className="dc-content"><Md>{payload.content}</Md></div>}
        {payload.embeds.map((e, i) => <EmbedCard key={i} e={{ ...e, footer: e.footer }} />)}
        {payload.buttons.length > 0 && (
          <div className="dc-buttons">{payload.buttons.map((b, i) => <span key={i} className="dp-btn grey">{b.label || '…'} ↗</span>)}</div>
        )}
      </div>
    </div>
  );
}
