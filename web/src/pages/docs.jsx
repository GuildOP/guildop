import { NavLink, Navigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { ErrorView, Loading, Markdown, PageHeader, useAsync, useTitle } from '../ui.jsx';

export default function Docs() {
  const { slug } = useParams();
  const { t, locale } = useApp();
  const list = useAsync(() => api(`/docs?lang=${locale}`), [locale]);
  const doc = useAsync(() => (slug ? api(`/docs/${slug}?lang=${locale}`) : Promise.resolve(null)), [slug, locale]);
  useTitle(doc.data?.title ?? t('docs'));
  if (list.loading) return <Loading />;
  if (list.error) return <ErrorView error={list.error} />;
  if (!slug) return <Navigate to={`/docs/${list.data[0].slug}`} replace />;
  return (
    <>
      <PageHeader title={t('docs')} />
      <div className="content docs">
        <nav className="docs-nav" aria-label={t('docs')}>
          {list.data.map((d) => <NavLink key={d.slug} to={`/docs/${d.slug}`} className={({ isActive }) => (isActive ? 'on' : '')}>{d.title}</NavLink>)}
        </nav>
        <article className="docs-body">
          {doc.loading || (!doc.data && !doc.error) ? <Loading /> : doc.error ? <ErrorView error={doc.error} /> : <Markdown>{doc.data.body}</Markdown>}
        </article>
      </div>
    </>
  );
}
