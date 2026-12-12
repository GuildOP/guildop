import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, Markdown, PageHeader, Pager, fmtDate, fmtDateTime, useAsync } from '../ui.jsx';
import { EmbedCard, Md } from '../embed-preview.jsx';

const ERRORS = { login: 'errLogin', 'not-member': 'errNotMember', offline: 'errOffline' };

function PostCard({ post }) {
  const { locale, t } = useApp();
  return (
    <Link to={`/news/${post.slug}`} className="card post-card">
      {post.cover && <img src={post.cover} alt="" loading="lazy" />}
      <div className="card-body">
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <div className="meta"><Avatar src={post.author.avatar} size={20} /> {t('by')} {post.author.name} · {fmtDate(post.published_at, locale)}</div>
      </div>
    </Link>
  );
}

function PostRow({ post }) {
  const { locale } = useApp();
  return (
    <Link to={`/news/${post.slug}`} className="post-row">
      <time>{fmtDate(post.published_at, locale)}</time>
      <div><h3>{post.title}</h3><p>{post.excerpt}</p></div>
    </Link>
  );
}

// The latest messages of a Discord channel, shown on a page.
function FeedBlock({ feed }) {
  const { locale, me, t } = useApp();
  return (
    <div className="feed">
      <h2>{feed.title}</h2>
      {feed.hidden && me.admin && <div className="alert">{t('previewHidden')}</div>}
      {feed.items.length === 0 && !feed.hidden && <p className="muted">{t('noPosts')}</p>}
      {feed.items.map((m) => (
        <article key={m.id} className="feed-msg">
          <Avatar src={m.author.avatar} size={40} />
          <div className="feed-body">
            <div className="meta"><strong>{m.author.name}</strong> · {fmtDateTime(m.at, locale)}</div>
            {m.content && <div className="md"><Md>{m.content}</Md></div>}
            {m.embeds.map((e, i) => <EmbedCard key={i} e={e} />)}
            {m.images.map((u) => <img key={u} className="feed-img" src={u} alt="" loading="lazy" />)}
          </div>
        </article>
      ))}
    </div>
  );
}

function Feeds({ placement }) {
  const { data } = useAsync(() => api(`/feeds?placement=${placement}`), [placement]);
  return data?.map((f) => <FeedBlock key={f.id} feed={f} />) ?? null;
}

export function FeedPage() {
  const { id } = useParams();
  const { data, error, loading } = useAsync(() => api(`/feeds/${id}`), [id]);
  if (loading) return <Loading />;
  if (error) return <ErrorView error={error} />;
  return (
    <>
      <PageHeader title={data.title} />
      <section className="content narrow"><FeedBlock feed={{ ...data, title: '' }} /></section>
    </>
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
      <div className="hero" style={settings.theme.hero === 'banner' && guild.banner ? { backgroundImage: `linear-gradient(90deg, color-mix(in srgb, var(--bg) 90%, transparent), color-mix(in srgb, var(--bg) 55%, transparent)), url(${guild.banner})` } : undefined}>
        <div className="hero-in">
        {err && <div className="alert">{t(err)}</div>}
        <h1>{settings.name}</h1>
        <p className="lead">{settings.tagline}</p>
        <p className="muted">{settings.description}</p>
        <div className="row">
          {settings.inviteUrl && <a className="btn primary" href={settings.inviteUrl}>Discord</a>}
          {guild.memberCount > 0 && <span className="muted small">{guild.memberCount} {t('members').toLowerCase()}</span>}
        </div>
        </div>
      </div>
      <section className="content">
        {settings.homeBody && <div className="home-body"><Markdown>{settings.homeBody}</Markdown></div>}
        <Feeds placement="home" />
        <h2>{t('latestPosts')}</h2>
        {posts.loading ? <Loading /> : posts.data?.items.length ? <div className="post-rows">{posts.data.items.slice(0, 4).map((p) => <PostRow key={p.slug} post={p} />)}</div> : <p className="muted">{t('noPosts')}</p>}
        <p className="more"><Link to="/news">{t('allPosts')} →</Link></p>
      </section>
    </>
  );
}

export function News() {
  const { t, names } = useApp();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const { data, loading } = useAsync(() => api(`/posts?page=${page}`), [page]);
  return (
    <>
      <PageHeader title={names.news} />
      <section className="content">
        <Feeds placement="news" />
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
      <PageHeader title={data.title}><Link to="/news" className="btn ghost">{t('back')}</Link></PageHeader>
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
