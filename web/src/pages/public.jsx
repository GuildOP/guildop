import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, Markdown, PageHeader, Pager, fmtDate, fmtDateTime, useAsync, useTitle } from '../ui.jsx';
import { Blocks } from '../blocks.jsx';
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

// The way in to the rest of the site. Icons are 24x24 line paths.
const DOORS = [
  ['/members', 'members', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a5 5 0 0 1 3 4.5v1'],
  ['/leaderboard', 'leaderboard', 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8'],
  ['/staff', 'staff', 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4'],
  ['/docs', 'docs', 'M6 3h9l4 4v14H6zM15 3v4h4M9.5 12h6M9.5 16h6'],
];

function StatusCard({ posts }) {
  const { site, t, locale, names } = useApp();
  const { guild, settings } = site;
  const n = (x) => new Intl.NumberFormat(locale).format(x);
  const rows = [
    posts?.total > 0 && [names.news, n(posts.total)],
    posts?.items?.[0] && [t('lastPost'), fmtDate(posts.items[0].published_at, locale)],
  ].filter(Boolean);
  return (
    <aside className="hero-card">
      <div className="hero-card-head">
        {guild.icon ? <img src={guild.icon} alt="" width="52" height="52" /> : <span className="brand-fallback">{settings.name.slice(0, 2)}</span>}
        <div><strong>{settings.name}</strong><span className={guild.online ? 'live on' : 'live'}>{guild.online ? t('botOn') : t('botOff')}</span></div>
      </div>
      {rows.length > 0 && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </aside>
  );
}

export function Home() {
  const { site, t, L, names, locale } = useApp();
  useTitle();
  const [params] = useSearchParams();
  const posts = useAsync(() => api(`/posts?page=1&lang=${locale}`), [locale]);
  const err = ERRORS[params.get('error')];
  const { settings, guild } = site;
  return (
    <>
      <div className="hero" style={settings.theme.hero === 'banner' && guild.banner ? { backgroundImage: `linear-gradient(90deg, color-mix(in srgb, var(--bg) 90%, transparent), color-mix(in srgb, var(--bg) 55%, transparent)), url(${guild.banner})` } : undefined}>
        <div className="hero-in hero-two"><div>
        {err && <div className="alert">{t(err)}</div>}
        <h1>{settings.name}</h1>
        <p className="lead">{settings.tagline}</p>
        <p className="muted">{settings.description}</p>
        <div className="row">
          {site.trial && <a className="btn primary big" href={site.trial.invite}>{L('Try it free for {days} days').replace('{days}', site.trial.days)}</a>}
          {settings.inviteUrl && <a className={`btn big ${site.trial ? '' : 'primary'}`} href={settings.inviteUrl}>{settings.inviteLabel || t('joinDiscord')}</a>}
          <Link className="btn ghost big" to="/news">{names.news}</Link>
        </div>
        </div><StatusCard posts={posts.data} />
        </div>
      </div>
      <nav className="doors" aria-label={t('community')}>
        {DOORS.filter(([to]) => to !== '/docs' || site.docs).map(([to, key, d]) => (
          <Link key={to} to={to}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
            <span><b>{names[key] ?? t(key)}</b><small>{t(`door_${key}`)}</small></span>
          </Link>
        ))}
      </nav>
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
  const { t, names, locale } = useApp();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const { data, loading } = useAsync(() => api(`/posts?page=${page}&lang=${locale}`), [page, locale]);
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
  const { data, error, loading } = useAsync(() => api(`/posts/${slug}?lang=${locale}`), [slug, locale]);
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
  const { locale } = useApp();
  const { data, error, loading } = useAsync(() => api(`/pages/${slug}?lang=${locale}`), [slug, locale]);
  if (loading) return <Loading />;
  if (error) return <ErrorView error={error} />;
  return (
    <>
      <PageHeader title={data.title} />
      <article className="content narrow"><Blocks body={data.body} /></article>
    </>
  );
}

export function NotFound() {
  const { t } = useApp();
  return <div className="empty"><h2>{t('notFound')}</h2><Link className="btn primary" to="/">{t('home')}</Link></div>;
}
