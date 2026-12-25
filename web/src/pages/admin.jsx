import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { ErrorView, Loading, PageHeader, useAsync } from '../ui.jsx';
import { EmbedEditor, EmbedList } from './embeds.jsx';
import { PrivacyAdmin } from './privacy-admin.jsx';
import { Store } from './store.jsx';
import { DiscordPreview } from '../discord-preview.jsx';
import { ColorInput, Field, explain } from '../module-form.jsx';
import { FAMILIES, FAMILY, ICON, ICON_DEFAULT } from '../modules-meta.js';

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
        {item('/admin/bot', '🤖', t('botLook'))}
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
          <Route path="bot" element={<BotLook />} />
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

// Leaving with changes that are not saved asks first.
function useLeaveGuard(dirty) {
  useEffect(() => {
    if (!dirty) return;
    const stop = (e) => { e.preventDefault(); };
    const link = (e) => { const a = e.target.closest?.('a[href]'); if (a && a.target !== '_blank' && !confirm(document.documentElement.lang === 'fr' ? 'Quitter sans enregistrer tes changements ?' : 'Leave without saving your changes?')) { e.preventDefault(); e.stopPropagation(); } };
    window.addEventListener('beforeunload', stop);
    document.addEventListener('click', link, true);
    return () => { window.removeEventListener('beforeunload', stop); document.removeEventListener('click', link, true); };
  }, [dirty]);
}

function ModuleTile({ gid, mod, meta, onState, onSetup }) {
  const [open, setOpen] = useState(false);
  const { t, locale } = useApp();
  const [enabled, setEnabled] = useState(mod.enabled);
  const [cfg, setCfg] = useState(mod.config);
  const [saved, setSaved] = useState(mod.config); // what the server has, to know what changed
  const [hidden, setHidden] = useState(mod.hidden ?? []);
  const [errors, setErrors] = useState([]);
  const [state, setState] = useState(null); // null, 'busy', 'ok' or a sentence
  const [tab, setTab] = useState(0);
  const L = (o) => o?.[locale] ?? o?.en;
  const dirty = JSON.stringify(cfg) !== JSON.stringify(saved);
  useLeaveGuard(dirty);
  const editable = mod.fields.length > 0 || (mod.actions?.length ?? 0) > 0 || mod.name === 'logging';
  // Fields are split into tabs at each "group" entry; fields before the first group go to a first tab.
  const tabs = [];
  for (const f of mod.fields) {
    if (f.type === 'group' || !tabs.length) tabs.push({ label: f.type === 'group' ? f.label : { en: 'General', fr: 'Général' }, help: f.help, fields: [] });
    if (f.type !== 'group') tabs[tabs.length - 1].fields.push(f);
  }
  const cur = tabs[Math.min(tab, tabs.length - 1)];

  // The answer holds the settings as stored (cleaned up, secrets masked). Returns whether it worked.
  const put = async (on, config) => {
    setState('busy'); setErrors([]);
    try {
      const r = await api(`/admin/guilds/${gid}/modules/${mod.name}`, { method: 'PUT', body: { enabled: on, config } });
      setSaved(r.config); setCfg((now) => (JSON.stringify(now) === JSON.stringify(config) ? r.config : now)); setHidden(r.hidden ?? []); setState('ok');
      return true;
    } catch (e) {
      const list = (e.data?.issues ?? []).map((x) => explain(x, mod.fields, config, L));
      setErrors(list);
      setState(list.length ? L({ en: 'Not saved. Fix what is in red.', fr: "Pas enregistré. Corrige ce qui est en rouge." }) : e.data?.message ?? t('error'));
      const at = tabs.findIndex((x) => x.fields.some((f) => list[0]?.path.split('.')[0] === f.key));
      if (at >= 0) setTab(at);
      return false;
    }
  };
  const submit = (e) => { e.preventDefault(); put(enabled, cfg); };
  // The switch saves the last settings that were saved, never a half-written form.
  const flip = async (v) => { setEnabled(v); onState(v); if (v && editable) setOpen(true); if (!(await put(v, saved))) { setEnabled(!v); onState(!v); } };
  const icon = (size) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[mod.name] ?? ICON_DEFAULT} /></svg>;
  const toggle = (
    <label className="hw" title={enabled ? t('modOn') : t('modOff')}>
      <input type="checkbox" checked={enabled} onChange={(e) => flip(e.target.checked)} aria-label={L(mod.title)} /><i />
    </label>
  );
  const onCard = (e) => { if (editable && !e.target.closest('.hw, .mt-body, a, input, button')) setOpen(!open); };
  const preview = mod.preview && open;
  return (
    <div className={`mt-tile${enabled ? ' is-on' : ''}${editable ? ' can-open' : ''}${open ? ' open' : ''}`}>
      <div className="mt-top" onClick={onCard}>
        <span className="mt-ico">{icon(18)}</span>
        <strong>{L(mod.title)}</strong>
        <span className="mt-desc">{L(mod.description)}</span>
        {dirty && <span className="mt-dirty">{L({ en: 'Not saved', fr: 'Pas enregistré' })}</span>}
        {mod.installed && <span className="mt-src">v{mod.version ?? '1'}</span>}
        {toggle}
        {editable && <button type="button" className="mt-chev" aria-expanded={open} aria-label={`${t('settings2')} ${L(mod.title)}`} onClick={() => setOpen(!open)}>›</button>}
      </div>
      {open && (
        <div className="mt-body">
          <p className="mod-desc mt-fulldesc">{L(mod.description)}</p>
          {mod.missing?.length > 0 && <div className="alert">{t('missingPerms')} <b>{mod.missing.join(', ')}</b>. {meta.invite && <a href={meta.invite} target="_blank" rel="noopener">{t('fixPerms')}</a>}</div>}
          {hidden.map((h) => <div className="mod-note" key={h.name + h.module}><span>{h.by === mod.name
            ? L({ en: `Your /${h.name} replaces the /${h.name} of the module "${h.module}". Rename yours to get both.`, fr: `Ton /${h.name} remplace le /${h.name} du module « ${h.module} ». Renomme le tien pour avoir les deux.` })
            : L({ en: `/${h.name} does not show: "${h.by}" uses the same name.`, fr: `/${h.name} n'apparaît pas : « ${h.by} » utilise le même nom.` })}</span></div>)}
          {mod.name === 'logging' && <LogSetup gid={gid} cfg={cfg} onDone={onSetup} />}
          {mod.actions?.length > 0 && <Actions gid={gid} mod={mod} cfg={cfg} meta={meta} save={async () => { if (dirty && !(await put(enabled, cfg))) throw new Error(L({ en: 'Fix the settings below first.', fr: "Corrige d'abord les réglages plus bas." })); }} />}
          <div className={preview ? 'mt-split' : ''}>
            <form className="form mod-form" onSubmit={submit} noValidate>
              {mod.presets?.length > 0 && (
                <div className="presets" role="group" aria-label={L({ en: 'Ready-made settings', fr: 'Réglages tout prêts' })}>
                  <span>{L({ en: 'Start from', fr: 'Partir de' })}</span>
                  {mod.presets.map((p) => <button type="button" key={p.key} className="btn ghost" title={L(p.help)} onClick={() => setCfg({ ...cfg, ...structuredClone(p.config) })}>{L(p.label)}</button>)}
                </div>
              )}
              {tabs.length > 1 && <div className="mt-tabs" role="tablist">{tabs.map((x, n) => <button type="button" key={n} role="tab" aria-selected={cur === x} className={cur === x ? 'on' : ''} onClick={() => setTab(n)}>{L(x.label)}{errors.some((e) => x.fields.some((f) => e.path.split('.')[0] === f.key)) && ' ⚠️'}</button>)}</div>}
              {cur?.help && <p className="muted mt-tabhelp">{L(cur.help)}</p>}
              {cur?.fields.map((f) => <Field key={f.key} f={f} value={cfg[f.key]} meta={meta} errors={errors} onChange={(v) => setCfg((c) => ({ ...c, [f.key]: v }))} />)}
              {errors.length > 0 && <ul className="form-errors">{errors.map((e) => <li key={e.path}><b>{e.where}</b> {e.why}</li>)}</ul>}
              {mod.fields.length > 0 && (
                <div className={`savebar${dirty ? ' dirty' : ''}`}>
                  <span role="status">{dirty && state !== 'busy' && (state === null || state === 'ok') ? <span className="muted">{L({ en: 'You have changes that are not saved.', fr: "Tu as des changements pas enregistrés." })}</span> : state === 'ok' ? <span className="ok">✓ {t('saved')}</span> : state && state !== 'busy' ? <span className="bad">{state}</span> : null}</span>
                  {dirty && <button type="button" className="btn ghost" onClick={() => { setCfg(saved); setErrors([]); setState(null); }}>{L({ en: 'Undo changes', fr: 'Annuler les changements' })}</button>}
                  <button className="btn success" disabled={state === 'busy' || !dirty}>{t('save')}</button>
                </div>
              )}
            </form>
            {preview && <LivePreview gid={gid} mod={mod} cfg={cfg} meta={meta} />}
          </div>
        </div>
      )}
    </div>
  );
}

// The messages these settings give, drawn like Discord, a moment after each change.
function LivePreview({ gid, mod, cfg, meta }) {
  const { locale } = useApp();
  const [data, setData] = useState(null);
  const [note, setNote] = useState(null);
  const print = JSON.stringify(cfg);
  useEffect(() => {
    let old = false;
    const timer = setTimeout(async () => {
      try { const r = await api(`/admin/guilds/${gid}/modules/${mod.name}/preview`, { method: 'POST', body: { config: cfg } }); if (!old) { setData(r); setNote(null); } } catch (e) {
        if (old) return;
        const first = e.data?.issues?.[0];
        const x = first && explain(first, mod.fields, cfg, (o) => o?.[locale] ?? o?.en);
        setNote(x ? `${x.where} ${x.why}` : e.data?.message ?? null);
      }
    }, 350);
    return () => { old = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [print]);
  return (
    <aside className="lp" aria-label={locale === 'fr' ? 'Aperçu dans Discord' : 'Preview in Discord'}>
      <h4>{locale === 'fr' ? 'Aperçu dans Discord' : 'Preview in Discord'}</h4>
      {note && <p className="dp-note" role="status">{note}</p>}
      {data && <DiscordPreview messages={data.messages} meta={{ ...meta, names: data.names }} locale={locale} />}
    </aside>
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

// ---- Look of the bot ----------------------------------------------------------
// Shrinks a picture in the browser, so a photo straight from a phone is accepted. Animated GIFs go as they are.
async function pictureOf(file, width, height) {
  const read = () => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
  if (file.type === 'image/gif') return read();
  const img = await createImageBitmap(file);
  const k = Math.max(width / img.width, height / img.height);
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  canvas.getContext('2d').drawImage(img, (width - img.width * k) / 2, (height - img.height * k) / 2, img.width * k, img.height * k);
  return canvas.toDataURL('image/png');
}

function BotLook() {
  const { locale } = useApp();
  const guilds = useAsync(() => api('/admin/guilds'), []);
  const [gid, setGid] = useState(null);
  if (guilds.loading) return <Loading />;
  const current = gid ?? guilds.data[0]?.id;
  return (
    <>
      {guilds.data.length > 1 && <div className="row">{guilds.data.map((g) => <button key={g.id} className={`btn ${g.id === current ? 'primary' : 'ghost'}`} onClick={() => setGid(g.id)}>{g.name ?? g.id}</button>)}</div>}
      {current && <GuildLook key={current} gid={current} locale={locale} />}
    </>
  );
}

function GuildLook({ gid, locale }) {
  const { t } = useApp();
  const L = (en, fr) => (locale === 'fr' ? fr : en);
  const meta = useAsync(() => api(`/admin/guilds/${gid}/meta`), [gid]);
  const [d, setD] = useState({});
  const [color, setColor] = useState('#5865f2');
  const [s, save] = useSaved();
  const [painted, paint] = useSaved();
  const [count, setCount] = useState(null);
  if (meta.loading) return <Loading />;
  const bot = meta.data?.bot;
  if (!bot) return <div className="alert">{t('botOffline')}</div>;
  const pick = (key, w, h) => async (e) => { const file = e.target.files[0]; e.target.value = ''; if (file) setD({ ...d, [key]: await pictureOf(file, w, h) }); };
  const own = (key, has) => (d[key] !== undefined ? d[key] !== null : has);
  return (
    <>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(async () => { await api(`/admin/guilds/${gid}/bot`, { method: 'PUT', body: d }); setD({}); await meta.reload(); }); }}>
        <h2>{L('The bot in this server', 'Le bot dans ce serveur')}</h2>
        <p className="muted">{L('Give it a name and a face that match your server. Your other servers do not change.', 'Donne-lui un nom et un visage qui vont avec ton serveur. Tes autres serveurs ne changent pas.')}</p>
        <div className="bot-look">
          <div className="bot-banner" style={d.banner ? { backgroundImage: `url(${d.banner})` } : undefined} />
          <img src={d.avatar ?? bot.avatar} alt="" />
          <strong>{d.nick || (d.nick === undefined ? bot.name : L('Usual name', 'Nom habituel'))}</strong>
        </div>
        <label>{L('Name', 'Nom')}<input className="input" maxLength={32} value={d.nick ?? bot.nick} placeholder={bot.name} onChange={(e) => setD({ ...d, nick: e.target.value })} /></label>
        <label>{L('Bio', 'Bio')}<textarea className="input" rows={2} maxLength={190} value={d.bio ?? ''} placeholder={L('Leave empty to keep the current one', 'Laisse vide pour garder celle en place')} onChange={(e) => setD((x) => { const { bio, ...rest } = x; return e.target.value ? { ...rest, bio: e.target.value } : rest; })} /></label>
        <label>{L('Picture', 'Photo')}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pick('avatar', 512, 512)} /></label>
        {own('avatar', bot.ownAvatar) && <button type="button" className="link" onClick={() => setD({ ...d, avatar: null })}>{L('Go back to the usual picture', 'Revenir à la photo habituelle')}</button>}
        <label>{L('Banner', 'Bannière')}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pick('banner', 960, 384)} /></label>
        {own('banner', bot.ownBanner) && <button type="button" className="link" onClick={() => setD({ ...d, banner: null })}>{L('Go back to the usual banner', 'Revenir à la bannière habituelle')}</button>}
        <div className="row"><button className="btn primary" disabled={!Object.keys(d).length || s === '…'}>{t('save')}</button><SaveState s={s} /></div>
      </form>
      <form className="form" onSubmit={(e) => { e.preventDefault(); paint(async () => setCount((await api(`/admin/guilds/${gid}/style`, { method: 'POST', body: { color } })).changed)); }}>
        <h2>{L('One color everywhere', 'Une couleur partout')}</h2>
        <p className="muted">{L('Puts this color on the cards of every module of this server. Messages already posted change when you post them again.', 'Met cette couleur sur les cartes de tous les modules de ce serveur. Les messages déjà publiés changent quand tu les publies de nouveau.')}</p>
        <ColorInput value={color} onChange={setColor} />
        <div className="row"><button className="btn primary" disabled={painted === '…' || !/^#[0-9a-f]{6}$/i.test(color)}>{L('Use it everywhere', "L'utiliser partout")}</button>{painted === 'ok' && <span className="ok" role="status">✓ {L(`${count} modules changed`, `${count} modules modifiés`)}</span>}{painted && !['ok', '…'].includes(painted) && <span className="bad">{painted}</span>}</div>
      </form>
    </>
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
      <label className="check"><input type="checkbox" checked={!!v.simpleText} onChange={(e) => set('simpleText', e.target.checked)} /> {t('simpleText')}</label>
      <div className="row"><button className="btn primary">{t('save')}</button><SaveState s={s} /></div>
    </form>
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

