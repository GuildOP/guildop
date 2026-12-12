import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, Markdown, PageHeader, Pager, fmtDateTime, useAsync } from '../ui.jsx';

export function Forum() {
  const { t, locale } = useApp();
  const { data, error, loading } = useAsync(() => api('/forum/categories'), []);
  return (
    <>
      <PageHeader title={t('forum')} />
      <section className="content">
        {error ? <ErrorView error={error} /> : loading ? <Loading /> : (
          <div className="list">
            {data.map((c) => (
              <Link key={c.id} to={`/forum/c/${c.id}`} className="row-card">
                <div><strong>{c.name}</strong>{c.staffOnly && <span className="pill">staff</span>}<p className="muted">{c.description}</p></div>
                <div className="muted right">{c.threads} {t('threads')}{c.last && <><br />{c.last.title.slice(0, 40)}<br />{fmtDateTime(c.last.at, locale)}</>}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function Editor({ onSubmit, label, withTitle, onCancel, initial = '' }) {
  const { t } = useApp();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState(initial);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({ title, body });
      setTitle('');
      setBody('');
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="editor" onSubmit={submit}>
      {withTitle && <input className="input" placeholder={t('title')} value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={120} required />}
      <textarea className="input" rows={5} placeholder={`${t('message')} (${t('mdHelp')})`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={8000} required />
      <div className="row">
        <button className="btn primary" disabled={busy}>{label}</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>{t('cancel')}</button>}
      </div>
    </form>
  );
}

export function ForumCategory() {
  const { id } = useParams();
  const { t, me, locale } = useApp();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const [composing, setComposing] = useState(false);
  const { data, error, loading } = useAsync(() => api(`/forum/categories/${id}/threads?page=${page}`), [id, page]);
  if (error) return <ErrorView error={error} />;
  if (loading) return <Loading />;
  const create = async (v) => {
    const r = await api(`/forum/categories/${id}/threads`, { method: 'POST', body: { title: v.title, body: v.body } });
    nav(`/forum/t/${r.id}`);
  };
  return (
    <>
      <PageHeader title={data.category.name}>
        <Link to="/forum" className="btn ghost">{t('back')}</Link>
        {me.member && <button className="btn primary" onClick={() => setComposing(!composing)}>{t('newThread')}</button>}
      </PageHeader>
      <section className="content">
        {composing && <Editor withTitle label={t('post')} onSubmit={create} onCancel={() => setComposing(false)} />}
        {data.items.length === 0 ? <p className="muted">{t('noThreads')}</p> : (
          <div className="list">
            {data.items.map((th) => (
              <Link key={th.id} to={`/forum/t/${th.id}`} className="row-card">
                <div>
                  <strong>{th.pinned && '📌 '}{th.locked && '🔒 '}{th.title}</strong>
                  <p className="muted"><Avatar src={th.author.avatar} size={16} /> {th.author.name}</p>
                </div>
                <div className="muted right">{th.posts} {t('posts')}<br />{fmtDateTime(th.last_post_at, locale)}</div>
              </Link>
            ))}
          </div>
        )}
        <Pager page={data.page} pages={data.pages} onChange={(p) => setParams({ page: p })} />
      </section>
    </>
  );
}

export function Thread() {
  const { id } = useParams();
  const { t, me, locale } = useApp();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const [editing, setEditing] = useState(null);
  const { data, error, loading, reload } = useAsync(() => api(`/forum/threads/${id}?page=${page}`), [id, page]);
  if (error) return <ErrorView error={error} />;
  if (loading && !data) return <Loading />;
  const { thread } = data;
  const isAdmin = me.admin;

  const reply = async ({ body }) => {
    await api(`/forum/threads/${id}/posts`, { method: 'POST', body: { body } });
    const last = Math.ceil((data.total + 1) / 20);
    if (last !== page) setParams({ page: last }); else await reload();
  };
  const saveEdit = async ({ body }) => {
    await api(`/forum/posts/${editing}`, { method: 'PUT', body: { body } });
    setEditing(null);
    reload();
  };
  const remove = async (p) => {
    if (!confirm(t('delete') + '?')) return;
    const r = await api(`/forum/posts/${p.id}`, { method: 'DELETE' });
    if (r.threadDeleted) nav(`/forum/c/${thread.category.id}`); else reload();
  };
  const patch = (b) => api(`/forum/threads/${id}`, { method: 'PATCH', body: b }).then(reload);

  return (
    <>
      <PageHeader title={thread.title}>
        <Link to={`/forum/c/${thread.category.id}`} className="btn ghost">{thread.category.name}</Link>
        {isAdmin && <>
          <button className="btn ghost" onClick={() => patch({ pinned: !thread.pinned })}>{thread.pinned ? t('unpin') : t('pin')}</button>
          <button className="btn ghost" onClick={() => patch({ locked: !thread.locked })}>{thread.locked ? t('unlock') : t('lock')}</button>
        </>}
      </PageHeader>
      <section className="content narrow">
        {data.posts.map((p) => (
          <article key={p.id} className="post">
            <Avatar src={p.author.avatar} size={40} />
            <div className="post-main">
              <div className="meta"><strong style={p.author.color ? { color: p.author.color } : undefined}>{p.author.name}</strong> · {fmtDateTime(p.created_at, locale)}{p.edited_at && ` · ${t('edited')}`}</div>
              {editing === p.id ? <Editor label={t('save')} initial={p.body} onSubmit={saveEdit} onCancel={() => setEditing(null)} /> : <Markdown>{p.body}</Markdown>}
              {(p.mine || isAdmin) && editing !== p.id && (
                <div className="row small">
                  {p.mine && <button className="link" onClick={() => setEditing(p.id)}>{t('edit')}</button>}
                  <button className="link danger" onClick={() => remove(p)}>{t('delete')}</button>
                </div>
              )}
            </div>
          </article>
        ))}
        <Pager page={data.page} pages={data.pages} onChange={(p) => setParams({ page: p })} />
        {thread.locked && !isAdmin ? <p className="muted">🔒 {t('locked')}</p> : me.member && <Editor label={t('reply')} onSubmit={reply} />}
      </section>
    </>
  );
}
