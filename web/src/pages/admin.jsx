import { useEffect, useRef, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { ErrorView, Loading, PageHeader, useAsync } from '../ui.jsx';
import { EmbedEditor, EmbedList } from './embeds.jsx';
import { PrivacyAdmin } from './privacy-admin.jsx';

export default function Admin() {
  const { me, t, names } = useApp();
  if (!me.user) return <ErrorView error={{ status: 401 }} />;
  if (!me.admin) return <ErrorView error={{ status: 403 }} />;
  const item = (to, icon, label) => <NavLink to={to} className={({ isActive }) => `dash-link${isActive ? ' on' : ''}`}><span>{icon}</span>{label}</NavLink>;
  return (
    <div className="dash">
      <aside className="dash-nav">
        <div className="dash-title">{t('admin')}</div>
        {item('/admin/modules', '🧩', t('modules'))}
        {item('/admin/store', '🛒', t('store'))}
        {item('/admin/appearance', '🎨', t('appearance'))}
        {item('/admin/site', '⚙', t('siteSettings'))}
        {item('/admin/embeds', '💬', t('embeds'))}
        {item('/admin/feeds', '📡', t('feeds'))}
        {item('/admin/posts', '✎', names.news)}
        {item('/admin/pages', '§', t('pages'))}
        {item('/admin/privacy', '🔒', t('privacy'))}
      </aside>
      <section className="dash-body">
        <Routes>
          <Route index element={<Navigate to="modules" replace />} />
          <Route path="modules" element={<Modules />} />
          <Route path="store" element={<Store />} />
          <Route path="appearance" element={<Appearance />} />
          <Route path="site" element={<SiteSettings />} />
          <Route path="pages" element={<List kind="pages" cols={['title', 'slug']} />} />
          <Route path="pages/:id" element={<PageEditor />} />
          <Route path="posts" element={<List kind="posts" cols={['title', 'slug']} />} />
          <Route path="posts/:id" element={<PostEditor />} />
          <Route path="embeds" element={<EmbedList />} />
          <Route path="embeds/:id" element={<EmbedEditor />} />
          <Route path="privacy" element={<PrivacyAdmin />} />
          <Route path="feeds" element={<Feeds />} />
        </Routes>
      </section>
    </div>
  );
}

const useSaved = () => {
  const [state, set] = useState(null);
  return [state, async (fn) => { set('…'); try { await fn(); set('ok'); } catch (e) { set(e.data?.issues?.[0] ? `${e.data.issues[0].path}: ${e.data.issues[0].message}` : e.data?.message ?? 'error'); } }];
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

// Modules are grouped by what they do. Unknown modules from the store go to "Extra".
const FAMILY = {
  logging: 'guard', moderation: 'guard', automod: 'guard', logs: 'guard', verification: 'guard',
  welcome: 'social', autoroles: 'social', levels: 'social', birthdays: 'social', rolebuttons: 'social', starboard: 'social',
  giveaways: 'fun', polls: 'fun', suggestions: 'fun', tickets: 'fun', reminders: 'fun', tags: 'fun', embeds: 'fun',
  privacy: 'guard', antinuke: 'guard', antiraid: 'guard', appeals: 'guard', honeypot: 'guard', wordfilter: 'guard', rolebackup: 'guard', rolemanager: 'guard',
  activity: 'social', confessions: 'social', invites: 'social', tempvoice: 'social', twitch: 'social', kick: 'social', crossroles: 'social',
  forms: 'fun', voicesupport: 'fun', customcommands: 'fun', cashtags: 'fun', channels: 'fun', chanstats: 'fun', github: 'fun',
  games: 'play', bastion: 'play', farm: 'play', mechanic: 'play', esport: 'play', fivem: 'play', redm: 'play', amp: 'play', freegames: 'play', patchnotes: 'play',
};
const FAMILIES = [['guard', { en: 'Safety and logs', fr: 'Sécurité et journaux' }], ['social', { en: 'Community', fr: 'Communauté' }], ['fun', { en: 'Engagement and tools', fr: 'Engagement et outils' }], ['play', { en: 'Games', fr: 'Jeux' }], ['extra', { en: 'Extra', fr: 'Extra' }]];

const ICON = {
  logging: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  logs: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6',
  moderation: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z',
  automod: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM12 8v5M12 16h.01',
  verification: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
  welcome: 'M15 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 8v6M16 11h6',
  autoroles: 'M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01',
  levels: 'M5 20V10M12 20V4M19 20v-7',
  birthdays: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3 8 4s-1 3 4 3zM12 7s1.5-4 4-3 1 3-4 3z',
  giveaways: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3 8 4s-1 3 4 3zM12 7s1.5-4 4-3 1 3-4 3z',
  rolebuttons: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  starboard: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z',
  polls: 'M4 6h10M4 12h16M4 18h7',
  suggestions: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  tickets: 'M3 9V6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6zM14 6v12',
  reminders: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  tags: 'M5 9h14M5 15h14M10 3L8 21M16 3l-2 18',
  embeds: 'M4 4h16v16H4zM4 9h16M9 9v11',
  privacy: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',
  antinuke: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM9 9l6 6M15 9l-6 6',
  antiraid: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM13 7l-3 5h4l-3 5',
  appeals: 'M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5L5 7zM19 7l-2.5 6h5L19 7z',
  honeypot: 'M7 7h10l1.5 4v6a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-6L7 7zM8 4h8M6 12c2 2 4-1 6 1s4-1 6-1',
  wordfilter: 'M4 5h16v11H9l-5 4zM8 10.5h8',
  rolebackup: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4M12 8v4l3 2',
  rolemanager: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20v-1a5 5 0 0 1 5-5h2M14 17l2 2 4-4',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  confessions: 'M4 5h16v11H9l-5 4zM10 9a2 2 0 1 1 2 2v1M12 14h.01',
  invites: 'M3 6h18v12H3zM3 7l9 7 9-7',
  tempvoice: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4M19 3v4M17 5h4',
  twitch: 'M5 3h15v11l-4 4h-4l-3 3v-3H5zM11 7.5v5M15.5 7.5v5',
  kick: 'M3 6h12v12H3zM15 10l6-3v10l-6-3z',
  crossroles: 'M4 8h13l-3-3M20 16H7l3 3',
  forms: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',
  voicesupport: 'M4 14v-2a8 8 0 0 1 16 0v2M4 13h3v6H4zM17 13h3v6h-3zM19 19a4 4 0 0 1-4 2h-2',
  customcommands: 'M4 5h16v14H4zM8 10l3 2-3 2M13 15h3',
  cashtags: 'M12 3v18M16.5 7.5C16 6 14.3 5.5 12 5.500c-2.5 0-4.5 1-4.5 3.2 0 4.3 9.5 2.3 9.5 6.6 0 2.2-2 3.2-5 3.2-2.5 0-4.5-.8-5-2.7',
  channels: 'M4 4h7v5H4zM4 15h7v5H4zM11 6.500h4v11h-4M15 12h5',
  chanstats: 'M4 20V9M9.3 20V4M14.7 20v-8M20 20V7',
  github: 'M6 4v12M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8c0 5-12 3-12 8',
  games: 'M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.5 1.500h-7A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4zM8 10.500v3M6.5 12h3M16 12h.01',
  bastion: 'M5 21V8h3V5h2v3h4V5h2v3h3v13zM10 21v-5h4v5',
  farm: 'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3.5 2.5 5 6 5z',
  mechanic: 'M14 7a4.5 4.5 0 0 0-6 5.500L3.5 17 7 20.5 11.5 16A4.5 4.5 0 0 0 17 10l-3 3-3-3z',
  esport: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8',
  fivem: 'M4 16v-4l2.5-5h11L20 12v4zM4 12h16M7 16v2M17 16v2M7.5 14h.01M16.5 14h.01',
  redm: 'M3 15c3 2.5 15 2.5 18 0-1-1.5-3-2-4-2l-1.5-6c-1-1-2.5 0-3.5 0s-2.5-1-3.5 0L7 13c-1 0-3 .500-4 2z',
  amp: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h5M12 17h5',
  freegames: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M9.5 3.500L12 7l2.5-3.5',
  patchnotes: 'M6 3h9l4 4v14H6zM15 3v4h4M9.5 13h5M12 10.500v5M9.5 18h5',
};
const ICON_DEFAULT = 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5';

function GuildModules({ gid }) {
  const { t, locale } = useApp();
  const meta = useAsync(() => api(`/admin/guilds/${gid}/meta`), [gid]);
  const mods = useAsync(() => api(`/admin/guilds/${gid}/modules`), [gid]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [on, setOn] = useState({});
  if (meta.loading || mods.loading) return <Loading />;
  const isOn = (m) => on[m.name] ?? m.enabled;
  const q = query.trim().toLowerCase();
  const shown = mods.data.filter((m) => (filter === 'all' || (filter === 'on') === isOn(m)) && (!q || `${m.title.en} ${m.title.fr} ${m.name}`.toLowerCase().includes(q)));
  const count = mods.data.filter(isOn).length;
  return (
    <>
      {meta.data.channels.length === 0 && <div className="alert">{t('botOffline')}</div>}
      <div className="mt-bar">
        <div className="mod-read"><b>{count}</b><i>/ {mods.data.length}</i><span>{t('modActive')}</span></div>
        <div className="seg" role="group">
          {[['all', t('modAll')], ['on', t('modOn')], ['off', t('modOff')]].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
        <input className="input mt-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={locale === 'fr' ? 'Chercher un module…' : 'Search modules…'} />
      </div>
      {FAMILIES.map(([fam, label]) => {
        const list = shown.filter((m) => (FAMILY[m.name] ?? 'extra') === fam);
        if (!list.length) return null;
        return (
          <section key={fam} className="mt-group">
            <h3>{label[locale] ?? label.en}<em>{list.length}</em></h3>
            <div className="mt-grid">
              {list.map((m) => <ModuleTile key={m.name} gid={gid} mod={m} meta={meta.data} onSetup={() => { meta.reload(); mods.reload(); }} onState={(v) => setOn((st) => ({ ...st, [m.name]: v }))} />)}
            </div>
          </section>
        );
      })}
      {shown.length === 0 && <div className="empty">{t('modNone')}</div>}
    </>
  );
}

function LogSetup({ gid, cfg, onDone }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const set = ['messages', 'members', 'moderation', 'voice', 'channels', 'roles', 'server'].filter((k) => cfg[k]).length;
  const run = async () => {
    setBusy(true); setErr(null);
    try { await api(`/admin/guilds/${gid}/logging/setup`, { method: 'POST', body: {} }); onDone(); } catch (e) { setErr(e.data?.message ?? e.message ?? t('error')); } finally { setBusy(false); }
  };
  return (
    <div className="mod-note">
      <div className="grow"><b>{t('logQuick')}</b> <span className="muted">{set}/7 {t('logSet')}</span><p className="muted">{t('logQuickHelp')}</p>{err && <p className="err">{err}</p>}</div>
      <button type="button" className="btn primary" disabled={busy} onClick={run}>{busy ? t('logBusy') : set === 7 ? t('logRepair') : t('logCreate')}</button>
    </div>
  );
}

function ModuleTile({ gid, mod, meta, onState, onSetup }) {
  const [open, setOpen] = useState(false);
  const card = useRef(null);
  const { t, locale } = useApp();
  const [enabled, setEnabled] = useState(mod.enabled);
  const [cfg, setCfg] = useState(mod.config);
  const [tab, setTab] = useState(0);
  const [s, save] = useSaved();
  const L = (o) => o[locale] ?? o.en;
  const editable = mod.fields.length > 0 || (mod.actions?.length ?? 0) > 0 || mod.name === 'logging';
  // The answer holds the settings as stored (cleaned up, secrets masked).
  const put = (body) => save(async () => setCfg((await api(`/admin/guilds/${gid}/modules/${mod.name}`, { method: 'PUT', body })).config));
  const submit = (e) => { e.preventDefault(); put({ enabled, config: cfg }); };
  const flip = (v) => { setEnabled(v); onState(v); if (v && editable) setOpen(true); put({ enabled: v, config: cfg }); };
  const icon = (size) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[mod.name] ?? ICON_DEFAULT} /></svg>;
  const toggle = (
    <label className="hw" title={enabled ? t('modOn') : t('modOff')}>
      <input type="checkbox" checked={enabled} onChange={(e) => flip(e.target.checked)} aria-label={L(mod.title)} /><i />
    </label>
  );
  // Fields are split into tabs at each "group" entry; fields before the first group go to a first tab.
  const tabs = [];
  for (const f of mod.fields) {
    if (f.type === 'group' || !tabs.length) tabs.push({ label: f.type === 'group' ? f.label : { en: 'General', fr: 'Général' }, help: f.help, fields: [] });
    if (f.type !== 'group') tabs[tabs.length - 1].fields.push(f);
  }
  const cur = tabs[Math.min(tab, tabs.length - 1)];
  const onCard = (e) => { if (editable && !e.target.closest('.hw, .mt-body, a, input')) setOpen(!open); };
  return (
    <div ref={card} className={`mt-tile${enabled ? ' is-on' : ''}${editable ? ' can-open' : ''}${open ? ' open' : ''}`}>
      <div className="mt-top" onClick={onCard}>
        <span className="mt-ico">{icon(18)}</span>
        <strong>{L(mod.title)}</strong>
        <span className="mt-desc">{L(mod.description)}</span>
        {mod.installed && <span className="mt-src">v{mod.version ?? '1'}</span>}
        {toggle}
        {editable && <button type="button" className="mt-chev" aria-expanded={open} aria-label={`${t('settings2')} ${L(mod.title)}`} onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>›</button>}
      </div>
      {open && (
        <div className="mt-body">
          <p className="mod-desc mt-fulldesc">{L(mod.description)}</p>
          {mod.missing?.length > 0 && <div className="alert">{t('missingPerms')} <b>{mod.missing.join(', ')}</b>. {meta.invite && <a href={meta.invite} target="_blank" rel="noopener">{t('fixPerms')}</a>}</div>}
          {mod.name === 'logging' && <LogSetup gid={gid} cfg={cfg} onDone={onSetup} />}
          {mod.actions?.length > 0 && <Actions gid={gid} mod={mod} cfg={cfg} meta={meta} save={() => api(`/admin/guilds/${gid}/modules/${mod.name}`, { method: 'PUT', body: { enabled, config: cfg } })} />}
          <form className="form mod-form" onSubmit={submit}>
            {tabs.length > 1 && <div className="mt-tabs" role="tablist">{tabs.map((x, n) => <button type="button" key={n} role="tab" className={cur === x ? 'on' : ''} onClick={() => setTab(n)}>{L(x.label)}</button>)}</div>}
            {cur?.help && <p className="muted mt-tabhelp">{L(cur.help)}</p>}
            {cur?.fields.map((f) => <Field key={f.key} f={f} value={cfg[f.key]} meta={meta} onChange={(v) => setCfg({ ...cfg, [f.key]: v })} />)}
            {mod.fields.length > 0 && <div className="row sheet-actions"><button className="btn primary">{t('save')}</button><SaveState s={s} /></div>}
          </form>
        </div>
      )}
    </div>
  );
}

// Things an admin does from the panel instead of a slash command: post a panel, start a giveaway...
function Actions({ gid, mod, cfg, meta, save }) {
  const { locale } = useApp();
  const L = (o) => o[locale] ?? o.en;
  return (
    <div className="mt-actions">
      {mod.actions.map((a) => <ActionBox key={a.key} gid={gid} mod={mod} a={a} cfg={cfg} meta={meta} save={save} L={L} />)}
    </div>
  );
}

function ActionBox({ gid, mod, a, cfg, meta, save, L }) {
  const { t, locale } = useApp();
  const posted = mod.posts?.find((p) => p.key === a.key);
  const [channelId, setChannelId] = useState(posted?.channel_id ?? '');
  const [vals, setVals] = useState(() => Object.fromEntries((a.fields ?? []).filter((f) => f.key).map((f) => [f.key, f.default ?? (f.type === 'bool' ? false : f.type === 'number' ? 0 : f.type === 'roles' || f.type === 'channels' ? [] : '')])));
  const [state, setState] = useState(null);
  const run = async () => {
    setState({ busy: true });
    try {
      await save();
      const r = await api(`/admin/guilds/${gid}/modules/${mod.name}/actions/${a.key}`, { method: 'POST', body: { channelId, ...vals } });
      setState({ ok: r.message ?? (locale === 'fr' ? 'Fait.' : 'Done.') });
    } catch (e) { setState({ err: e.data?.message ?? e.message ?? t('error') }); }
  };
  return (
    <div className="mt-action">
      <div className="grow">
        <b>{L(a.label)}</b>
        {a.help && <p className="muted">{L(a.help)}</p>}
        {(a.fields ?? []).map((f0) => { const f = f0.from ? { ...f0, options: [{ value: '', label: { en: '—', fr: '—' } }, ...(cfg[f0.from.list] ?? []).map((x) => ({ value: x[f0.from.value], label: { en: x[f0.from.label] || x[f0.from.value], fr: x[f0.from.label] || x[f0.from.value] } }))] } : f0; return <Field key={f.key} f={f} value={vals[f.key]} meta={meta} onChange={(v) => setVals({ ...vals, [f.key]: v })} />; })}
        {a.channel && (
          <label>{locale === 'fr' ? 'Salon' : 'Channel'}
            <select className="input" value={channelId} onChange={(e) => setChannelId(e.target.value)}><option value="">{t('pickChannel')}</option>{meta.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}</select>
          </label>
        )}
        {state?.err && <p className="err pre" role="alert">{state.err}</p>}
        {state?.ok && <p className="ok-text pre" role="status">✓ {state.ok}</p>}
      </div>
      <button type="button" className="btn primary" disabled={state?.busy || (a.channel && !channelId)} onClick={run}>{state?.busy ? '…' : posted && a.channel ? (locale === 'fr' ? 'Mettre à jour' : 'Update') : (locale === 'fr' ? 'Lancer' : 'Run')}</button>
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
    case 'select': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label[locale] ?? o.label.en}</option>)}</select>; break;
    case 'color': input = <div className="row"><input className="color-input" type="color" value={value || '#5865f2'} onChange={(e) => onChange(e.target.value)} /><input className="input grow" value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={7} /></div>; break;
    case 'list': return <ListField f={f} value={value} onChange={onChange} meta={meta} label={label} help={help} />;
    case 'bool': return <label className="check"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
    case 'number': input = <input className="input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />; break;
    case 'textarea': input = <textarea className="input" rows={3} value={value} onChange={(e) => onChange(e.target.value)} />; break;
    case 'channel': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('pickChannel')}</option>{channelOpts}</select>; break;
    case 'secret': input = <input className="input" type="password" autoComplete="new-password" value={value ?? ''} onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value)} />; break;
    case 'voice': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('pickChannel')}</option>{meta.voice?.map((c) => <option key={c.id} value={c.id}>🔊 {c.name}</option>)}</select>; break;
    case 'voices': input = <>{chips(value, (id) => onChange(value.filter((x) => x !== id)), (id) => `🔊 ${meta.voice?.find((c) => c.id === id)?.name ?? id}`)}<select className="input" value="" onChange={(e) => addTo(e.target.value)}><option value="">{t('pickChannel')}</option>{meta.voice?.map((c) => <option key={c.id} value={c.id}>🔊 {c.name}</option>)}</select></>; break;
    case 'category': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('pickChannel')}</option>{meta.categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>; break;
    case 'role': input = <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{t('pickRole')}</option>{meta.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>; break;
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

// A repeatable group of fields (ticket types, role buttons...). Each item folds open to edit.
function ListField({ f, value, onChange, meta, label, help }) {
  const { locale } = useApp();
  const [openAt, setOpenAt] = useState(null);
  const L = (o) => o[locale] ?? o.en;
  const add = () => { onChange([...value, { ...f.blank, [f.idKey]: (Math.random().toString(36) + '000000').slice(2, 8) }]); setOpenAt(value.length); };
  const patch = (n, key, v) => onChange(value.map((x, k) => (k === n ? { ...x, [key]: v } : x)));
  return (
    <div className="mt-list">
      <span className="mt-list-title">{label}{help && <small> — {help}</small>}</span>
      {value.map((item, n) => (
        <div key={item[f.idKey] ?? n} className={`mt-item${openAt === n ? ' open' : ''}`}>
          <div className="mt-item-head" onClick={() => setOpenAt(openAt === n ? null : n)}>
            <button type="button" className="mt-item-name" aria-expanded={openAt === n}>{item[f.itemLabel] || '…'}</button>
            <button type="button" className="icon" aria-label={L({ en: 'Remove', fr: 'Retirer' })} onClick={(e) => { e.stopPropagation(); onChange(value.filter((_, k) => k !== n)); setOpenAt(null); }}>✕</button>
          </div>
          {openAt === n && <div className="mt-item-body">{f.fields.map((sub) => <Field key={sub.key} f={sub} value={item[sub.key]} meta={meta} onChange={(v) => patch(n, sub.key, v)} />)}</div>}
        </div>
      ))}
      <button type="button" className="btn ghost" disabled={value.length >= (f.max ?? 10)} onClick={add}>+ {L(f.addLabel ?? { en: 'Add', fr: 'Ajouter' })}</button>
    </div>
  );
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
      <label>{t('homeBody')}<small>{t('homeBodyHelp')}</small><textarea className="input mono" rows={10} maxLength={20000} value={v.homeBody} onChange={(e) => set('homeBody', e.target.value)} /></label>
      {text('inviteUrl', t('invite'), { type: 'url', placeholder: 'https://discord.gg/…' })}
      {text('inviteLabel', t('inviteLabel'), { maxLength: 40, placeholder: 'Discord' })}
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

// ---- Module store -------------------------------------------------------------
function Store() {
  const { t, locale } = useApp();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [going, setGoing] = useState(null);
  const load = () => api('/admin/store').then(setData).catch((e) => setErr(e));
  useEffect(() => { load(); }, []);
  const act = async (name, fn) => { setBusy(name); try { await fn(); await load(); } catch (e) { setErr(e); } setBusy(null); };
  const restart = () => act('restart', () => api('/admin/restart', { method: 'POST' }));
  if (err && !data) return <div className="alert">{t('storeUnavailable')} ({err.message ?? err.status})</div>;
  if (!data) return <div className="center-block"><div className="spinner" /></div>;
  const pick = (o) => o?.[locale] ?? o?.en;
  const q = query.trim().toLowerCase();
  const shown = data.items.filter((m) => (filter === 'all' || (filter === 'in') === !!m.installed) && (!q || `${m.name} ${pick(m.title)} ${pick(m.description)}`.toLowerCase().includes(q)));
  return (
    <div>
      <h2>{t('store')}</h2>
      <p className="muted">{t('storeHelp')}</p>
      <div className="mod-bar">
        <div className="mod-read"><b>{String(data.items.filter((m) => m.installed).length).padStart(2, '0')}</b><i>/ {String(data.items.length).padStart(2, '0')}</i><span>{t('stInstalled')}</span></div>
        <div className="seg" role="group">
          {[['all', t('modAll')], ['in', t('stInstalled')], ['out', t('stAvailable')]].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
        <span className="grow" />
        <input className="input search" placeholder={t('stSearch')} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {err && <div className="alert">{err.message}</div>}
      {data.restartNeeded && (
        <div className="alert">
          {t('restartNeeded')} {data.canRestart ? <button className="btn primary" onClick={restart}>{t('restartNow')}</button> : <code>sudo systemctl restart guildop</code>}
        </div>
      )}
      {data.errors.map((e) => <div className="alert" key={e.name}>{e.name}: {e.error}</div>)}
      <div className="mod-grid st-grid">
        {shown.map((m) => (
          <div className={`mod-card st-card${m.installed ? ' is-on' : ''}`} key={m.name}>
            <div className="mod-in">
              <div className="mod-head">
                <div className="mod-tab">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[m.name] ?? ICON_DEFAULT} /></svg>
                  <strong>{pick(m.title)}</strong>
                </div>
                <span className="mod-idx">v{m.version}</span>
              </div>
              <div className="mod-body">
                <p className="mod-desc clamp">{pick(m.description)}</p>
                {m.commands?.length > 0 && <p className="st-cmds">{m.commands.slice(0, 5).map((c) => <code key={c}>{c}</code>)}{m.commands.length > 5 && <code>+{m.commands.length - 5}</code>}</p>}
                <details className="st-setup"><summary>{t('howToSetup')}</summary><ol>{pick(m.setup)?.map((x, i) => <li key={i}>{x}</li>)}</ol>{m.botPermissions?.length > 0 && <p className="small">{t('needsPerms')}: {m.botPermissions.join(', ')}</p>}</details>
              </div>
              <div className="mod-foot">
                <span className="mod-src">{m.active ? t('active') : m.installed ? t('stInstalled') : t('stAvailable')}</span>
                {m.update && <button className="mod-open go" disabled={busy === m.name} onClick={() => act(m.name, () => api(`/admin/store/${m.name}/install`, { method: 'POST' }))}>{t('updateTo')} {m.version}</button>}
                {m.installed
                  ? <button className="mod-open" disabled={busy === m.name} onClick={() => setGoing(going === m.name ? null : m.name)} aria-expanded={going === m.name}>{t('uninstall')}</button>
                  : <button className="mod-open go" disabled={busy === m.name} onClick={() => act(m.name, () => api(`/admin/store/${m.name}/install`, { method: 'POST' }))}>{t('install')}</button>}
              </div>
              {going === m.name && <div className="st-remove"><button className="btn ghost" onClick={() => { setGoing(null); act(m.name, () => api(`/admin/store/${m.name}`, { method: 'DELETE' })); }}>{t('removeKeep')}</button><button className="btn danger" onClick={() => { setGoing(null); act(m.name, () => api(`/admin/store/${m.name}?erase=1`, { method: 'DELETE' })); }}>{t('removeErase')}</button></div>}
            </div>
          </div>
        ))}
      </div>
      {shown.length === 0 && <div className="empty">{t('modNone')}</div>}
    </div>
  );
}

// ---- Appearance ---------------------------------------------------------------
const PRESETS = { blurple: ['#5865f2', '#8b5cf6'], emerald: ['#10b981', '#06b6d4'], sunset: ['#f97316', '#ec4899'], rose: ['#f43f5e', '#a855f7'], ocean: ['#0ea5e9', '#6366f1'], mono: ['#e5e7eb', '#9ca3af'] };
function Appearance() {
  const { t, site, reloadSite, applyTheme } = useApp();
  const [th, setTh] = useState(site.settings.theme);
  const [s, save] = useSaved();
  const set = (k, v) => { const next = { ...th, [k]: v }; setTh(next); applyTheme(next, k === 'mode' ? v : undefined); };
  useEffect(() => () => applyTheme(site.settings.theme), []); // leaving without saving restores the saved look
  const choice = (key, options) => (
    <div className="choices">{options.map(([val, label]) => <button type="button" key={val} className={`choice${th[key] === val ? ' on' : ''}`} onClick={() => set(key, val)}>{label}</button>)}</div>
  );
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); save(async () => { await api('/admin/settings', { method: 'PUT', body: { ...site.settings, theme: th } }); await reloadSite(); }); }}>
      <h2>{t('appearance')}</h2>
      <label>{t('themeMode')}{choice('mode', [['dark', '🌙 ' + t('modeDark')], ['semi', '◐ ' + t('modeSemi')], ['light', '☀ ' + t('modeLight')]])}</label>
      <label>{t('themePreset')}
        <div className="choices">{Object.entries(PRESETS).map(([k, [a, b]]) => (
          <button type="button" key={k} className={`choice swatchbox${th.preset === k ? ' on' : ''}`} onClick={() => set('preset', k)}>
            <i style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} />{k}
          </button>))}
        </div>
      </label>
      <label>{t('themeAccent')}<span className="row"><input type="color" value={th.accent || PRESETS[th.preset][0]} onChange={(e) => set('accent', e.target.value)} />{th.accent && <button type="button" className="link" onClick={() => set('accent', '')}>{t('themeReset')}</button>}</span></label>
      <label>{t('themeLayout')}{choice('layout', [['top', t('layoutTop')], ['side', t('layoutSide')]])}</label>
      <label>{t('themeHero')}{choice('hero', [['gradient', t('heroGradient')], ['banner', t('heroBanner')], ['minimal', t('heroMinimal')]])}</label>
      <label>{t('themeRadius')}{choice('radius', [['sharp', t('radiusSharp')], ['soft', t('radiusSoft')], ['round', t('radiusRound')]])}</label>
      <label>{t('themeFont')}{choice('font', [['system', 'Aa System'], ['rounded', 'Aa Rounded'], ['serif', 'Aa Serif'], ['mono', 'Aa Mono']])}</label>
      <p className="muted">{t('themeHelp')}</p>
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

