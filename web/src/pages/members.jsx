import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, PageHeader, Pager, Markdown, fmtDate, useAsync } from '../ui.jsx';

export function Members() {
  const { t } = useApp();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const [q, setQ] = useState('');
  const { data, error, loading } = useAsync(() => api(`/members?page=${page}&q=${encodeURIComponent(q)}`), [page, q]);
  return (
    <>
      <PageHeader title={t('members')}>
        <input className="input search" placeholder={t('search')} value={q} onChange={(e) => { setQ(e.target.value); setParams({}); }} />
      </PageHeader>
      <section className="content">
        {error ? <ErrorView error={error} /> : loading && !data ? <Loading /> : (
          <>
            <div className="grid members">
              {data.items.map((m) => (
                <Link key={m.id} to={`/members/${m.id}`} className="card member-card">
                  <Avatar src={m.avatar} size={56} />
                  <strong style={m.color ? { color: m.color } : undefined}>{m.name}</strong>
                  {m.topRole && <span className="role" style={{ '--c': m.topRole.color }}>{m.topRole.name}</span>}
                  {m.level !== null && <span className="muted">{t('level')} {m.level}</span>}
                </Link>
              ))}
            </div>
            <Pager page={data.page} pages={data.pages} onChange={(p) => setParams({ page: p })} />
          </>
        )}
      </section>
    </>
  );
}

export function Member() {
  const { id } = useParams();
  const { t, locale } = useApp();
  const { data: m, error, loading } = useAsync(() => api(`/members/${id}`), [id]);
  if (loading) return <Loading />;
  if (error) return <ErrorView error={error} />;
  const pct = m.stats ? Math.round((m.stats.into / m.stats.needed) * 100) : 0;
  return (
    <>
      <PageHeader icon="user" title={m.name}><Link to="/members" className="btn ghost">{t('back')}</Link></PageHeader>
      <section className="content narrow">
        <div className="profile-card" style={{ '--pc': m.accent ?? 'var(--accent)' }}>
          <div className="profile-banner" />
          <div className="profile-body">
            <Avatar src={m.avatar} size={96} />
            <h2 style={m.color ? { color: m.color } : undefined}>{m.name}</h2>
            <div className="roles">{m.roles.map((r) => <span key={r.name} className="role" style={{ '--c': r.color }}>{r.name}</span>)}</div>
            {m.bio && <><h4>{t('about')}</h4><Markdown>{m.bio}</Markdown></>}
            {m.stats && (
              <>
                <h4>{t('stats')}</h4>
                <div className="xp"><div style={{ width: `${pct}%` }} /></div>
                <p className="muted">{t('level')} {m.stats.level} · {m.stats.into}/{m.stats.needed} XP · {m.stats.messages} {t('messagesCount')}{m.stats.rank ? ` · ${t('rank')} #${m.stats.rank}` : ''}</p>
              </>
            )}
            {m.links.length > 0 && <div className="row">{m.links.map((l) => <a key={l.url} className="btn ghost" href={l.url} target="_blank" rel="noopener noreferrer nofollow">{l.label}</a>)}</div>}
            {m.joinedAt && <p className="muted">{t('joined')} {fmtDate(m.joinedAt, locale)}</p>}
          </div>
        </div>
      </section>
    </>
  );
}

export function Leaderboard() {
  const { t } = useApp();
  const { data, error, loading } = useAsync(() => api('/leaderboard'), []);
  return (
    <>
      <PageHeader icon="trophy" title={t('leaderboard')} />
      <section className="content narrow">
        {error ? <ErrorView error={error} /> : loading ? <Loading /> : data.items.length === 0 ? <p className="muted">{t('noPosts')}</p> : (
          <ol className="board">
            {data.items.map((r, n) => (
              <li key={r.id}>
                <span className="n">{n + 1}</span>
                <Link to={`/members/${r.id}`}><Avatar src={r.avatar} size={36} /> <strong>{r.name}</strong></Link>
                <span className="muted">{t('level')} {r.level} · {r.xp} XP</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
