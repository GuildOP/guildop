import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, Markdown, PageHeader, Pager, fmtDate, useAsync } from '../ui.jsx';

const ERRORS = { login: 'errLogin', 'not-member': 'errNotMember', offline: 'errOffline' };

function PostCard({ post }) {
  const { locale, t } = useApp();
  return (
    <Link to={`/blog/${post.slug}`} className="card post-card">
      {post.cover && <img src={post.cover} alt="" loading="lazy" />}
      <div className="card-body">
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <div className="meta"><Avatar src={post.author.avatar} size={20} /> {t('by')} {post.author.name} · {fmtDate(post.published_at, locale)}</div>
      </div>
    </Link>
  );
}

export function Home() {
  const { site, t } = useApp();
  const [params] = useSearchParams();
  const posts = useAsync(() => api('/posts?page=1'), []);
  const err = ERRORS[params.get('error')];
  const { settings, guild } = site;
  return (
    <>
      <div className="hero" style={guild.banner ? { backgroundImage: `linear-gradient(90deg, #313338ee, #31333899), url(${guild.banner})` } : undefined}>
        {err && <div className="alert">{t(err)}</div>}
        <h1>{settings.name}</h1>
        <p className="lead">{settings.tagline}</p>
        <p className="muted">{settings.description}</p>
        <div className="row">
          {settings.inviteUrl && <a className="btn primary" href={settings.inviteUrl}>Discord</a>}
          {guild.memberCount > 0 && <span className="pill">{guild.memberCount} {t('members').toLowerCase()}</span>}
        </div>
      </div>
      <section className="content">
        <h2>{t('latestPosts')}</h2>
        {posts.loading ? <Loading /> : posts.data?.items.length ? <div className="grid">{posts.data.items.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}</div> : <p className="muted">{t('noPosts')}</p>}
      </section>
    </>
  );
}

export function Blog() {
  const { t } = useApp();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const { data, loading } = useAsync(() => api(`/posts?page=${page}`), [page]);
  return (
    <>
      <PageHeader title={t('blog')} />
      <section className="content">
        {loading ? <Loading /> : data.items.length ? <div className="grid">{data.items.map((p) => <PostCard key={p.slug} post={p} />)}</div> : <p className="muted">{t('noPosts')}</p>}
        {data && <Pager page={data.page} pages={data.pages} onChange={(p) => setParams({ page: p })} />}
      </section>
    </>
  );
}

export function Post() {
  const { slug } = useParams();
  const { t, locale } = useApp();
  const { data, error, loading } = useAsync(() => api(`/posts/${slug}`), [slug]);
  if (loading) return <Loading />;
  if (error) return <ErrorView error={error} />;
  return (
    <>
      <PageHeader title={data.title}><Link to="/blog" className="btn ghost">{t('back')}</Link></PageHeader>
      <article className="content narrow">
        {data.cover && <img className="cover" src={data.cover} alt="" />}
        <div className="meta"><Avatar src={data.author.avatar} size={24} /> {t('by')} {data.author.name} · {fmtDate(data.published_at, locale)}</div>
        <Markdown>{data.body}</Markdown>
      </article>
    </>
  );
}

export function CmsPage() {
  const { slug } = useParams();
  const { data, error, loading } = useAsync(() => api(`/pages/${slug}`), [slug]);
  if (loading) return <Loading />;
  if (error) return <ErrorView error={error} />;
  return (
    <>
      <PageHeader title={data.title} />
      <article className="content narrow"><Markdown>{data.body}</Markdown></article>
    </>
  );
}

export function NotFound() {
  const { t } = useApp();
  return <div className="empty"><h2>{t('notFound')}</h2><Link className="btn primary" to="/">{t('home')}</Link></div>;
}
