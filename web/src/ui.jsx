import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { useApp } from './app.jsx';
import { Icon } from './icons.jsx';

export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const run = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return fn().then(
      (data) => setState({ data, error: null, loading: false }),
      (error) => setState({ data: null, error, loading: false }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run, setData: (data) => setState({ data, error: null, loading: false }) };
}

export const Avatar = ({ src, size = 40, alt = '' }) => <img className="avatar" src={src} width={size} height={size} alt={alt} loading="lazy" />;

// A code block with a Copy button, so a command or a prompt can be taken in one click.
const textOf = (node) => (node == null || typeof node === 'boolean' ? '' : typeof node === 'object' ? (Array.isArray(node) ? node.map(textOf).join('') : textOf(node.props?.children)) : String(node));

function CodeBlock({ children }) {
  const { L } = useApp();
  const [done, setDone] = useState(false);
  const text = textOf(children).replace(/\n$/, '');
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked: the text can still be selected */ }
  };
  return <div className="codeblock"><button type="button" className="copy" onClick={copy}>{done ? '✓' : L('Copy')}</button><pre>{children}</pre></div>;
}

// A link to a page of this site keeps the language of the reader. Other addresses of the domain are left alone.
const OURS = /^\/(?:(?:news|p|docs|staff|members|leaderboard|feed|me|admin)(?:[/?#]|$)|[?#]|$)/;
const MdLink = ({ href = '', node, ...p }) => (OURS.test(href) ? <Link to={href} {...p} /> : /^\/(?!\/)/.test(href) ? <a href={href} {...p} /> : <a href={href} {...p} target="_blank" rel="noopener noreferrer nofollow" />);

// Long names and addresses may go to the next line after a _ or a /, so a table fits a phone.
function InlineCode({ node, children, ...p }) {
  const parts = typeof children === 'string' && !children.includes('\n') ? children.split(/(?<=[_/])/) : [children];
  return <code {...p}>{parts.map((x, i) => <Fragment key={i}>{i > 0 && <wbr />}{x}</Fragment>)}</code>;
}

export const Markdown = ({ children }) => (
  <div className="md">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: CodeBlock, a: MdLink, code: InlineCode, table: ({ node, ...p }) => <div className="md-table" tabIndex={0}><table {...p} /></div> }}>{children}</ReactMarkdown>
  </div>
);

export function Pager({ page, pages, onChange }) {
  const { t } = useApp();
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button className="btn ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>{t('previous')}</button>
      <span>{t('page')} {page} / {pages}</span>
      <button className="btn ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('next')}</button>
    </div>
  );
}

// Signing in goes through Discord and comes back to the home page: the language is remembered for the way back.
export function SignIn() {
  const { t, locale, pickLanguage, site } = useApp();
  return <a className="btn primary" href={`/api/auth/login?next=${encodeURIComponent(location.pathname)}`} onClick={() => { if (locale !== site.settings.locale && !localStorage.getItem('lang')) pickLanguage(locale); }}>{t('signIn')}</a>;
}

// A button that opens a small box: closes on an outside click or Escape.
export function Popover({ label, button, children, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc, true); };
  }, [open]);
  return (
    <span className={`pop ${className}`} ref={ref}>
      <button type="button" className="btn ghost pop-btn" aria-expanded={open} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(!open)}>{button}</button>
      {open && <div className="pop-in" role="dialog" aria-label={label}>{children(() => setOpen(false))}</div>}
    </span>
  );
}

export const Loading = () => <div className="center-block"><div className="spinner" /></div>;

// Shows the right message for an API failure.
export function ErrorView({ error }) {
  const { t, site } = useApp();
  if (error?.status === 401 || error?.status === 403) {
    return (
      <div className="empty">
        <h2>{t('membersOnly')}</h2>
        <p>{t('membersOnlyText')}</p>
        <SignIn />
        {site.settings.inviteUrl && <p><a href={site.settings.inviteUrl}>Discord</a></p>}
      </div>
    );
  }
  return <div className="empty"><h2>{error?.status === 404 ? t('notFound') : t('serverError')}</h2></div>;
}

export const fmtDate = (ts, locale) => new Date(ts * 1000).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
export const fmtDateTime = (ts, locale) => new Date(ts * 1000).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

// The name of the tab, while going from page to page.
export function useTitle(title) {
  const { site } = useApp();
  useEffect(() => { document.title = title ? `${title} · ${site.settings.name}` : site.settings.tagline ? `${site.settings.name} · ${site.settings.tagline}` : site.settings.name; }, [title, site]);
}

export function PageHeader({ icon = 'hash', title, children }) {
  useTitle(title);
  return (
    <header className="page-head">
      <span className="hash"><Icon name={icon} size={24} /></span>
      <h1>{title}</h1>
      <div className="spacer" />
      {children}
    </header>
  );
}
