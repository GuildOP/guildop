import { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useApp } from './app.jsx';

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
  return { ...state, reload: run };
}

export const Avatar = ({ src, size = 40, alt = '' }) => <img className="avatar" src={src} width={size} height={size} alt={alt} loading="lazy" />;

export const Markdown = ({ children }) => (
  <div className="md">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ href = '', ...p }) => (href.startsWith('/') ? <a href={href} {...p} /> : <a href={href} {...p} target="_blank" rel="noopener noreferrer nofollow" />) }}>{children}</ReactMarkdown>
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

export const Loading = () => <div className="center-block"><div className="spinner" /></div>;

// Shows the right message for an API failure.
export function ErrorView({ error }) {
  const { t, site } = useApp();
  if (error?.status === 401 || error?.status === 403) {
    return (
      <div className="empty">
        <h2>{t('membersOnly')}</h2>
        <p>{t('membersOnlyText')}</p>
        <a className="btn primary" href="/api/auth/login">{t('signIn')}</a>
        {site.settings.inviteUrl && <p><a href={site.settings.inviteUrl}>Discord</a></p>}
      </div>
    );
  }
  return <div className="empty"><h2>{error?.status === 404 ? t('notFound') : t('serverError')}</h2></div>;
}

export const fmtDate = (ts, locale) => new Date(ts * 1000).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
export const fmtDateTime = (ts, locale) => new Date(ts * 1000).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

export const PageHeader = ({ icon = '#', title, children }) => (
  <header className="page-head">
    <span className="hash">{icon}</span>
    <h1>{title}</h1>
    <div className="spacer" />
    {children}
  </header>
);
