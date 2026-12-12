import { useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { ErrorView, Loading, PageHeader, useAsync } from '../ui.jsx';
import { EmbedEditor, EmbedList } from './embeds.jsx';

export default function Admin() {
  const { me, t, names } = useApp();
  if (!me.user) return <ErrorView error={{ status: 401 }} />;
  if (!me.admin) return <ErrorView error={{ status: 403 }} />;
  const tab = (to, label) => <NavLink to={to} className={({ isActive }) => `tab${isActive ? ' on' : ''}`}>{label}</NavLink>;
  return (
    <>
      <PageHeader icon="⚙" title={t('admin')} />
      <nav className="tabs">
        {tab('/admin/modules', t('modules'))}
        {tab('/admin/site', t('siteSettings'))}
        {tab('/admin/embeds', t('embeds'))}
        {tab('/admin/feeds', t('feeds'))}
        {tab('/admin/posts', names.news)}
        {tab('/admin/pages', t('pages'))}
      </nav>
      <section className="content">
        <Routes>
          <Route index element={<Navigate to="modules" replace />} />
          <Route path="modules" element={<Modules />} />
          <Route path="site" element={<SiteSettings />} />
          <Route path="pages" element={<List kind="pages" cols={['title', 'slug']} />} />
          <Route path="pages/:id" element={<PageEditor />} />
          <Route path="posts" element={<List kind="posts" cols={['title', 'slug']} />} />
          <Route path="posts/:id" element={<PostEditor />} />
          <Route path="embeds" element={<EmbedList />} />
          <Route path="embeds/:id" element={<EmbedEditor />} />
          <Route path="feeds" element={<Feeds />} />
        </Routes>
      </section>
    </>
  );
}

const useSaved = () => {
  const [state, set] = useState(null);
  return [state, async (fn) => { set('…'); try { await fn(); set('ok'); } catch (e) { set(e.data?.issues?.[0] ? `${e.data.issues[0].path}: ${e.data.issues[0].message}` : 'error'); } }];
};
const SaveState = ({ s }) => {
  const { t } = useApp();
  return s === 'ok' ? <span className="ok">✓ {t('saved')}</span> : s && s !== '…' ? <span className="bad">{s}</span> : null;
};

// ---- Modules ---------------------------------------------------------------
function Modules() {
  const { t } = useApp();
  const guilds = useAsync(() => api('/admin/guilds'), []);
  const [gid, setGid] = useState(null);
  if (guilds.loading) return <Loading />;
  const current = gid ?? guilds.data[0]?.id;
  return (
    <>
      {guilds.data.length > 1 && (
        <div className="row">
          {guilds.data.map((g) => <button key={g.id} className={`btn ${g.id === current ? 'primary' : 'ghost'}`} onClick={() => setGid(g.id)}>{g.name ?? g.id}{g.main && ` (${t('main')})`}</button>)}
        </div>
      )}
      {current && <GuildModules key={current} gid={current} />}
    </>
  );
}

function GuildModules({ gid }) {
  const { t } = useApp();
  const meta = useAsync(() => api(`/admin/guilds/${gid}/meta`), [gid]);
  const mods = useAsync(() => api(`/admin/guilds/${gid}/modules`), [gid]);
  if (meta.loading || mods.loading) return <Loading />;
  return (
    <>
      {meta.data.channels.length === 0 && <div className="alert">{t('botOffline')}</div>}
      {mods.data.map((m) => <ModuleCard key={m.name} gid={gid} mod={m} meta={meta.data} />)}
    </>
  );
}

function ModuleCard({ gid, mod, meta }) {
  const { t, locale } = useApp();
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(mod.enabled);
  const [cfg, setCfg] = useState(mod.config);
  const [s, save] = useSaved();
  const L = (o) => o[locale] ?? o.en;
  const submit = (e) => { e.preventDefault(); save(() => api(`/admin/guilds/${gid}/modules/${mod.name}`, { method: 'PUT', body: { enabled, config: cfg } })); };
  return (
    <div className="card module">
      <div className="module-head">
        <div onClick={() => setOpen(!open)} className="grow pointer"><strong>{L(mod.title)}</strong><p className="muted">{L(mod.description)}</p></div>
        <label className="switch"><input type="checkbox" checked={enabled} onChange={(e) => { setEnabled(e.target.checked); save(() => api(`/admin/guilds/${gid}/modules/${mod.name}`, { method: 'PUT', body: { enabled: e.target.checked, config: cfg } })); }} /><span /></label>
      </div>
      {open && (
        <form className="form" onSubmit={submit}>
          {mod.fields.map((f) => <Field key={f.key} f={f} value={cfg[f.key]} meta={meta} onChange={(v) => setCfg({ ...cfg, [f.key]: v })} />)}
          <div className="row"><button className="btn primary">{t('save')}</button><SaveState s={s} /></div>
        </form>
      )}
    </div>
  );
}

function Field({ f, value, onChange, meta }) {
  const { t, locale } = useApp();
  const label = f.label[locale] ?? f.label.en;
  const help = f.help && (f.help[locale] ?? f.help.en);
  const channelOpts = meta.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>);
  const roleName = (id) => meta.roles.find((r) => r.id === id)?.name ?? id;
  const addTo = (id) => id && !value.includes(id) && onChange([...value, id]);
  const chips = (ids, remove, name) => <div className="chips">{ids.map((id) => <span key={id} className="chip">{name(id)}<button type="button" onClick={() => remove(id)}>✕</button></span>)}</div>;
  let input;
  switch (f.type) {
    case 'bool': return <label className="check"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
    case 'number': input = <input className="input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />; break;
    case 'textarea': input = <textarea className="input" rows={3} value={value} onChange={(e) => onChange(e.target.value)} />; break;
    case 'channel': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('pickChannel')}</option>{channelOpts}</select>; break;
    case 'channels': input = <>{chips(value, (id) => onChange(value.filter((x) => x !== id)), (id) => `#${meta.channels.find((c) => c.id === id)?.name ?? id}`)}<select className="input" value="" onChange={(e) => addTo(e.target.value)}><option value="">{t('pickChannel')}</option>{channelOpts}</select></>; break;
    case 'roles': input = <>{chips(value, (id) => onChange(value.filter((x) => x !== id)), roleName)}<select className="input" value="" onChange={(e) => addTo(e.target.value)}><option value="">{t('pickRole')}</option>{meta.roles.map((r) => <option key={r.id} value={r.id} disabled={!r.assignable}>{r.name}{!r.assignable ? ' 🔒' : ''}</option>)}</select></>; break;
    case 'rewards': input = (
      <>
        {value.map((r, i) => (
          <div className="row" key={i}>
            <input className="input narrow-input" type="number" min={1} value={r.level} onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, level: Number(e.target.value) } : x)))} />
            <select className="input grow" value={r.roleId} onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, roleId: e.target.value } : x)))}>
              {meta.roles.map((ro) => <option key={ro.id} value={ro.id}>{ro.name}</option>)}
            </select>
            <button type="button" className="icon" onClick={() => onChange(value.filter((_, n) => n !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn ghost" disabled={!meta.roles.length} onClick={() => onChange([...value, { level: 5, roleId: meta.roles[0].id }])}>{t('addReward')}</button>
      </>
    ); break;
    default: input = <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />;
  }
  return <label>{label}{help && <small> — {help}</small>}{input}</label>;
}

// ---- Site settings ----------------------------------------------------------
function SiteSettings() {
  const { t, site, reloadSite } = useApp();
  const meta = useAsync(() => api(`/admin/guilds/${site.guild.id}/meta`), []);
  const [v, setV] = useState(site.settings);
  const [s, save] = useSaved();
  const set = (k, val) => setV({ ...v, [k]: val });
  const text = (k, label, props) => <label>{label}<input className="input" value={v[k]} onChange={(e) => set(k, e.target.value)} {...props} /></label>;
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); save(async () => { await api('/admin/settings', { method: 'PUT', body: v }); await reloadSite(); }); }}>
      {text('name', t('siteName'), { maxLength: 60, required: true })}
      {text('tagline', t('tagline'), { maxLength: 120 })}
      <label>{t('description')}<textarea className="input" rows={3} maxLength={300} value={v.description} onChange={(e) => set('description', e.target.value)} /></label>
      <label>{t('accentColor')}<input type="color" value={v.accent} onChange={(e) => set('accent', e.target.value)} /></label>
      {text('inviteUrl', t('invite'), { type: 'url', placeholder: 'https://discord.gg/…' })}
      {text('footer', t('footer'), { maxLength: 200 })}
      <label>{t('siteLanguage')}<select className="input" value={v.locale} onChange={(e) => set('locale', e.target.value)}><option value="en">English</option><option value="fr">Français</option></select></label>
      {text('newsName', t('newsName'), { maxLength: 30, placeholder: t('news') })}
      <small className="muted">{t('newsNameHelp')}</small>
      {text('staffName', t('staffName'), { maxLength: 30, placeholder: t('staff') })}
      <label>{t('staffRoles')}
        <div className="chips">{v.staffRoles.map((id) => <span key={id} className="chip">{meta.data?.roles.find((r) => r.id === id)?.name ?? id}<button type="button" onClick={() => set('staffRoles', v.staffRoles.filter((x) => x !== id))}>✕</button></span>)}</div>
        <select className="input" value="" onChange={(e) => e.target.value && !v.staffRoles.includes(e.target.value) && set('staffRoles', [...v.staffRoles, e.target.value])}>
          <option value="">{t('pickRole')}</option>
          {meta.data?.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={v.staffPublic} onChange={(e) => set('staffPublic', e.target.checked)} /> {t('staffPublic')}</label>
      <label className="check"><input type="checkbox" checked={v.membersPublic} onChange={(e) => set('membersPublic', e.target.checked)} /> {t('membersPublic')}</label>
      <div className="row"><button className="btn primary">{t('save')}</button><SaveState s={s} /></div>
    </form>
  );
}

// ---- Channel feeds ------------------------------------------------------------
function Feeds() {
  const { t, site } = useApp();
  const meta = useAsync(() => api(`/admin/guilds/${site.guild.id}/meta`), []);
  const { data, loading, reload } = useAsync(() => api('/admin/feeds'), []);
  const blank = { title: '', channelId: '', placement: 'news', limit: 10, position: 0 };
  const [draft, setDraft] = useState(blank);
  const [err, setErr] = useState(null);
  if (loading || meta.loading) return <Loading />;
  const channels = meta.data.channels.filter((c) => c.public);
  const chName = (id) => meta.data.channels.find((c) => c.id === id)?.name ?? id;
  const where = { home: t('feedHome'), news: t('feedNews'), page: t('feedPage') };
  const add = async (e) => {
    e.preventDefault();
    setErr(null);
    try { await api('/admin/feeds', { method: 'POST', body: draft }); setDraft(blank); await reload(); } catch (x) { setErr(x.data?.issues?.[0]?.message ?? 'error'); }
  };
  const remove = async (f) => { if (confirm(`${t('delete')} "${f.title}"?`)) { await api(`/admin/feeds/${f.id}`, { method: 'DELETE' }); reload(); } };
  return (
    <>
      <p className="muted">{t('feedHelp')}</p>
      <div className="list">
        {data.map((f) => (
          <div key={f.id} className="row-card">
            <div className="grow"><strong>{f.title}</strong> <span className="muted">#{chName(f.channelId)} · {where[f.placement]} · {f.limit}</span></div>
            <button className="link danger" onClick={() => remove(f)}>{t('delete')}</button>
          </div>
        ))}
      </div>
      <form className="form card pad" onSubmit={add}>
        <label>{t('feedTitle')}<input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={60} required /></label>
        <label>{t('feedChannel')}
          <select className="input" value={draft.channelId} onChange={(e) => setDraft({ ...draft, channelId: e.target.value })} required>
            <option value="">{channels.length ? t('pickChannel') : t('noPublicChannel')}</option>
            {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
          </select>
        </label>
        <label>{t('feedWhere')}
          <select className="input" value={draft.placement} onChange={(e) => setDraft({ ...draft, placement: e.target.value })}>
            {Object.entries(where).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>{t('feedLimit')}<input className="input narrow-input" type="number" min={1} max={25} value={draft.limit} onChange={(e) => setDraft({ ...draft, limit: Number(e.target.value) })} /></label>
        {err && <div className="alert">{err}</div>}
        <div className="row"><button className="btn primary">+ {t('newItem')}</button></div>
      </form>
    </>
  );
}

// ---- Pages and posts ----------------------------------------------------------
function List({ kind, cols }) {
  const { t } = useApp();
  const nav = useNavigate();
  const { data, loading, reload } = useAsync(() => api(`/admin/${kind}`), [kind]);
  if (loading) return <Loading />;
  const remove = async (id) => { if (confirm(`${t('delete')}?`)) { await api(`/admin/${kind}/${id}`, { method: 'DELETE' }); reload(); } };
  return (
    <>
      <div className="row"><button className="btn primary" onClick={() => nav(`/admin/${kind}/new`)}>+ {t('newItem')}</button></div>
      <div className="list">
        {data.map((r) => (
          <div key={r.id} className="row-card">
            <div className="pointer grow" onClick={() => nav(`/admin/${kind}/${r.id}`)}><strong>{r[cols[0]]}</strong> <span className="muted">/{r[cols[1]]}</span> <span className={`pill ${r.published ? 'on' : ''}`}>{r.published ? t('published') : t('draft')}</span></div>
            <button className="link danger" onClick={() => remove(r.id)}>{t('delete')}</button>
          </div>
        ))}
      </div>
    </>
  );
}

function useEditor(kind, blank) {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = id === 'new';
  const [v, setV] = useState(isNew ? blank : null);
  const [s, save] = useSaved();
  const load = useAsync(async () => { if (!isNew) setV(await api(`/admin/${kind}/${id}`)); return true; }, [id]);
  const submit = (e) => {
    e.preventDefault();
    const body = { ...v };
    delete body.id; delete body.slug;
    save(async () => {
      if (isNew) { const r = await api(`/admin/${kind}`, { method: 'POST', body }); nav(`/admin/${kind}/${r.id}`, { replace: true }); }
      else await api(`/admin/${kind}/${id}`, { method: 'PUT', body });
    });
  };
  return { v, setV, s, submit, loading: load.loading || !v, nav, set: (k, val) => setV({ ...v, [k]: val }) };
}

const Check = ({ label, checked, onChange }) => <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;

function PageEditor() {
  const { t } = useApp();
  const e = useEditor('pages', { title: '', body: '', published: false, inNav: true, position: 0 });
  if (e.loading) return <Loading />;
  return (
    <form className="form" onSubmit={e.submit}>
      <label>{t('title')}<input className="input" value={e.v.title} onChange={(x) => e.set('title', x.target.value)} maxLength={100} required /></label>
      <label>{t('body')}<textarea className="input mono" rows={16} value={e.v.body} onChange={(x) => e.set('body', x.target.value)} /></label>
      <label>{t('position')}<input className="input narrow-input" type="number" min={0} value={e.v.position} onChange={(x) => e.set('position', Number(x.target.value))} /></label>
      <Check label={t('inNav')} checked={!!e.v.inNav} onChange={(c) => e.set('inNav', c)} />
      <Check label={t('published')} checked={!!e.v.published} onChange={(c) => e.set('published', c)} />
      <div className="row"><button className="btn primary">{t('save')}</button><button type="button" className="btn ghost" onClick={() => e.nav('/admin/pages')}>{t('back')}</button><SaveState s={e.s} /></div>
    </form>
  );
}

function PostEditor() {
  const { t } = useApp();
  const e = useEditor('posts', { title: '', excerpt: '', body: '', cover: null, published: false });
  if (e.loading) return <Loading />;
  return (
    <form className="form" onSubmit={e.submit}>
      <label>{t('title')}<input className="input" value={e.v.title} onChange={(x) => e.set('title', x.target.value)} maxLength={140} required /></label>
      <label>{t('excerpt')}<input className="input" value={e.v.excerpt} onChange={(x) => e.set('excerpt', x.target.value)} maxLength={300} /></label>
      <label>{t('cover')}<input className="input" type="url" value={e.v.cover ?? ''} onChange={(x) => e.set('cover', x.target.value || null)} placeholder="https://…" /></label>
      <label>{t('body')}<textarea className="input mono" rows={18} value={e.v.body} onChange={(x) => e.set('body', x.target.value)} /></label>
      <Check label={t('published')} checked={!!e.v.published} onChange={(c) => e.set('published', c)} />
      <div className="row"><button className="btn primary">{t('save')}</button><button type="button" className="btn ghost" onClick={() => e.nav('/admin/posts')}>{t('back')}</button><SaveState s={e.s} /></div>
    </form>
  );
}

