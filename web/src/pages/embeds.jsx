import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { sayAll, useApp, useSay } from '../app.jsx';
import { Loading, fmtDate, useAsync } from '../ui.jsx';
import { MessagePreview } from '../embed-preview.jsx';

const COLORS = ['#5865f2', '#23a559', '#f0b232', '#f23f43', '#eb459e', '#00a8fc', '#ffffff', '#4e5058'];
const blankEmbed = () => ({ author: null, title: '', url: null, description: '', color: '#5865f2', fields: [], image: null, thumbnail: null, footer: null, timestamp: false });
// Filled in the language of the site.
const TEMPLATES = {
  embedBlank: () => ({ content: '', embeds: [blankEmbed()], buttons: [] }),
  embedAnnounce: () => ({ content: '', embeds: [{ ...blankEmbed(), title: { en: '📢 Announcement' }, description: { en: 'Write your news here.\n\n**Bold**, *italic*, [links](https://example.com) all work.' }, footer: { text: { en: 'Posted by the team' }, iconUrl: null }, timestamp: true }], buttons: [] }),
  embedRules: () => ({ content: '', embeds: [{ ...blankEmbed(), color: '#f23f43', title: { en: '📜 Server rules' }, description: { en: 'Read these before you chat.' }, fields: [{ name: { en: '1. Be kind' }, value: { en: 'No harassment, hate or personal attacks.' }, inline: false }, { name: { en: '2. Stay on topic' }, value: { en: 'Use the right channel for each subject.' }, inline: false }, { name: { en: '3. No spam' }, value: { en: 'No ads or self-promotion without permission.' }, inline: false }] }], buttons: [] }),
  embedWelcome: () => ({ content: '', embeds: [{ ...blankEmbed(), color: '#23a559', title: { en: '👋 Welcome!' }, description: { en: 'Glad to have you here. Say hi and pick your roles.' }, fields: [{ name: { en: 'Start here' }, value: { en: '#rules · #roles · #general' }, inline: false }] }], buttons: [{ label: { en: 'Visit our website' }, url: 'https://example.com' }] }),
};

// Accepts our own format and Discord's API format (icon_url, numeric color, {url} images), so JSON from other tools works.
function normalize(json) {
  const u = (v) => (typeof v === 'string' && v ? v : null);
  const color = (c) => (typeof c === 'number' ? `#${c.toString(16).padStart(6, '0')}` : u(c));
  return {
    content: typeof json.content === 'string' ? json.content : '',
    buttons: (json.buttons ?? []).map((b) => ({ label: String(b.label ?? ''), url: String(b.url ?? '') })),
    embeds: (json.embeds ?? []).map((e) => ({
      author: e.author?.name ? { name: e.author.name, url: u(e.author.url), iconUrl: u(e.author.iconUrl ?? e.author.icon_url) } : null,
      title: e.title ?? '', url: u(e.url), description: e.description ?? '', color: color(e.color),
      fields: (e.fields ?? []).map((f) => ({ name: String(f.name), value: String(f.value), inline: !!f.inline })),
      image: u(e.image?.url ?? e.image), thumbnail: u(e.thumbnail?.url ?? e.thumbnail),
      footer: e.footer?.text ? { text: e.footer.text, iconUrl: u(e.footer.iconUrl ?? e.footer.icon_url) } : null,
      timestamp: !!e.timestamp,
    })),
  };
}

const errText = (e) => e?.data?.issues?.[0] ? `${e.data.issues[0].path}: ${e.data.issues[0].message}` : e?.data?.message ?? e?.message ?? 'error';

// ---- Small inputs ----------------------------------------------------------------
const Count = ({ value, max }) => <span className={`count${value.length > max ? ' over' : ''}`}>{value.length}/{max}</span>;

function Text({ label, value, onChange, max, url, placeholder }) {
  return (
    <label>{label}{max && <Count value={value ?? ''} max={max} />}
      <input className="input" type={url ? 'url' : 'text'} value={value ?? ''} maxLength={max} placeholder={placeholder ?? (url ? 'https://…' : '')} onChange={(e) => onChange(url ? e.target.value || null : e.target.value)} />
    </label>
  );
}

// A textarea with a small formatting toolbar that wraps the selected text.
function MdArea({ label, value, onChange, max, rows = 5 }) {
  const { t } = useApp();
  const ref = useRef(null);
  const wrap = (before, after = before, fallback = 'text') => {
    const el = ref.current;
    const a = el.selectionStart, b = el.selectionEnd;
    const sel = value.slice(a, b) || fallback;
    onChange(value.slice(0, a) + before + sel + after + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length); });
  };
  return (
    <label>{label}<Count value={value} max={max} />
      <div className="mdbar">
        <button type="button" title={t('bold')} onClick={() => wrap('**')}><b>B</b></button>
        <button type="button" title={t('italic')} onClick={() => wrap('*')}><i>I</i></button>
        <button type="button" title={t('code')} onClick={() => wrap('`')}>{'</>'}</button>
        <button type="button" title={t('linkMd')} onClick={() => wrap('[', '](https://)', 'text')}>🔗</button>
      </div>
      <textarea ref={ref} className="input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Section({ title, children, open = false }) {
  return <details className="sec" open={open}><summary>{title}</summary><div className="sec-body">{children}</div></details>;
}

// ---- One embed -------------------------------------------------------------------
function EmbedForm({ e, set }) {
  const { t } = useApp();
  const setField = (i, patch) => set({ fields: e.fields.map((f, n) => (n === i ? { ...f, ...patch } : f)) });
  const move = (i, d) => { const f = [...e.fields]; [f[i], f[i + d]] = [f[i + d], f[i]]; set({ fields: f }); };
  const author = e.author ?? { name: '', url: null, iconUrl: null };
  const footer = e.footer ?? { text: '', iconUrl: null };
  return (
    <div className="embed-form">
      <div className="colors">
        <span>{t('embedColor')}</span>
        {COLORS.map((c) => <button type="button" key={c} className={`swatch${e.color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => set({ color: c })} aria-label={c} />)}
        <input type="color" value={e.color ?? '#5865f2'} onChange={(x) => set({ color: x.target.value })} />
        <button type="button" className={`link${e.color ? '' : ' on'}`} onClick={() => set({ color: null })}>{t('embedNoColor')}</button>
      </div>
      <Text label={t('embedTitle')} value={e.title} max={256} onChange={(v) => set({ title: v })} />
      <MdArea label={t('embedDesc')} value={e.description} max={4096} rows={6} onChange={(v) => set({ description: v })} />

      <Section title={`${t('embedFields')} (${e.fields.length}/25)`} open={e.fields.length > 0}>
        {e.fields.map((f, i) => (
          <div key={i} className="field-row">
            <div className="field-main">
              <Text label={t('embedFieldName')} value={f.name} max={256} onChange={(v) => setField(i, { name: v })} />
              <MdArea label={t('embedFieldValue')} value={f.value} max={1024} rows={2} onChange={(v) => setField(i, { value: v })} />
              <label className="check"><input type="checkbox" checked={f.inline} onChange={(x) => setField(i, { inline: x.target.checked })} /> {t('embedInline')}</label>
            </div>
            <div className="field-side">
              <button type="button" className="icon" disabled={i === 0} title={t('moveUp')} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="icon" disabled={i === e.fields.length - 1} title={t('moveDown')} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="icon" title={t('delete')} onClick={() => set({ fields: e.fields.filter((_, n) => n !== i) })}>✕</button>
            </div>
          </div>
        ))}
        {e.fields.length < 25 && <button type="button" className="btn ghost" onClick={() => set({ fields: [...e.fields, { name: '', value: '', inline: false }] })}>+ {t('embedAddField')}</button>}
      </Section>

      <Section title={t('embedAuthor')} open={!!e.author}>
        <Text label={t('embedAuthor')} value={author.name} max={256} onChange={(v) => set({ author: v || author.url || author.iconUrl ? { ...author, name: v } : null })} />
        <Text label={t('embedAuthorUrl')} url value={author.url} onChange={(v) => set({ author: { ...author, url: v } })} />
        <Text label={t('embedIcon')} url value={author.iconUrl} onChange={(v) => set({ author: { ...author, iconUrl: v } })} />
      </Section>
      <Section title={`${t('embedImage')} / ${t('embedThumb')}`} open={!!(e.image || e.thumbnail)}>
        <Text label={t('embedImage')} url value={e.image} onChange={(v) => set({ image: v })} />
        <Text label={t('embedThumb')} url value={e.thumbnail} onChange={(v) => set({ thumbnail: v })} />
        <Text label={t('embedUrl')} url value={e.url} onChange={(v) => set({ url: v })} />
      </Section>
      <Section title={t('embedFooter')} open={!!e.footer || e.timestamp}>
        <Text label={t('embedFooter')} value={footer.text} max={2048} onChange={(v) => set({ footer: v || footer.iconUrl ? { ...footer, text: v } : null })} />
        <Text label={t('embedIcon')} url value={footer.iconUrl} onChange={(v) => set({ footer: { ...footer, iconUrl: v } })} />
        <label className="check"><input type="checkbox" checked={e.timestamp} onChange={(x) => set({ timestamp: x.target.checked })} /> {t('embedTimestamp')}</label>
      </Section>
    </div>
  );
}

// ---- Editor page -----------------------------------------------------------------
export function EmbedEditor() {
  const { id } = useParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const { t, L, site } = useApp();
  const isNew = id === 'new';
  const guilds = useAsync(() => api('/admin/guilds'), []);
  const [name, setName] = useState(() => L('Untitled'));
  const [guildId, setGuildId] = useState(null);
  const [payload, setPayload] = useState(TEMPLATES.embedBlank);
  const say = useSay();
  const template = isNew && TEMPLATES[state?.template];
  useEffect(() => { if (template && say) setPayload(sayAll(say, template())); }, [template, say]);
  const [channelId, setChannelId] = useState('');
  const [messageId, setMessageId] = useState(null);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState(null);
  const [json, setJson] = useState('');
  const [busy, setBusy] = useState(false);

  const row = useAsync(async () => {
    if (isNew) return null;
    const r = await api(`/admin/embeds/${id}`);
    setName(r.name); setGuildId(r.guildId); setPayload(r.payload); setChannelId(r.channelId ?? ''); setMessageId(r.messageId);
    return r;
  }, [id]);
  const gid = guildId ?? guilds.data?.[0]?.id;
  const meta = useAsync(() => (gid ? api(`/admin/guilds/${gid}/meta`) : Promise.resolve({ channels: [] })), [gid]);
  useEffect(() => setJson(JSON.stringify(payload, null, 2)), [payload]);

  if (guilds.loading || row.loading) return <Loading />;
  const set = (patch) => setPayload((p) => ({ ...p, ...patch }));
  const setEmbed = (patch) => setPayload((p) => ({ ...p, embeds: p.embeds.map((e, i) => (i === active ? { ...e, ...patch } : e)) }));
  const cur = payload.embeds[Math.min(active, payload.embeds.length - 1)];

  const run = async (fn, ok) => {
    setBusy(true); setStatus(null);
    try { await fn(); setStatus({ ok: ok ?? t('saved') }); } catch (e) { setStatus({ err: errText(e) }); } finally { setBusy(false); }
  };
  // Creates the row on first save, then keeps editing the same one.
  const ensureSaved = async () => {
    if (!isNew) return Number(id);
    const r = await api('/admin/embeds', { method: 'POST', body: { guildId: gid, name, payload } });
    nav(`/admin/embeds/${r.id}`, { replace: true });
    return r.id;
  };
  const saveDraft = () => run(async () => { if (isNew) await ensureSaved(); else await api(`/admin/embeds/${id}`, { method: 'PUT', body: { name, payload } }); });
  const send = () => run(async () => {
    const rid = await ensureSaved();
    await api(`/admin/embeds/${rid}/send`, { method: 'POST', body: { channelId, payload } });
    const r = await api(`/admin/embeds/${rid}`);
    setMessageId(r.messageId);
  }, t('embedSentTo'));
  const update = () => run(() => api(`/admin/embeds/${id}`, { method: 'PUT', body: { name, payload, apply: true } }), t('saved'));
  const remove = async () => {
    if (!confirm(`${t('delete')}?`)) return;
    const both = messageId && confirm(t('embedDeleteMsg') + '?');
    await api(`/admin/embeds/${id}${both ? '?deleteMessage=1' : ''}`, { method: 'DELETE' });
    nav('/admin/embeds');
  };
  const applyJson = () => { try { setPayload(normalize(JSON.parse(json))); setActive(0); setStatus({ ok: t('saved') }); } catch { setStatus({ err: 'JSON' }); } };
  const jumpUrl = messageId && channelId && `https://discord.com/channels/${gid}/${channelId}/${messageId}`;

  return (
    <div className="editor-grid">
      <form className="editor-form form" onSubmit={(e) => e.preventDefault()}>
        <div className="row">
          <Link to="/admin/embeds" className="btn ghost">← {t('back')}</Link>
          {messageId && <span className="pill on">{t('embedStatusSent')}</span>}
        </div>
        <Text label={t('embedName')} value={name} max={80} onChange={setName} />
        {isNew && guilds.data.length > 1 && (
          <label>{t('guild')}<select className="input" value={gid} onChange={(e) => setGuildId(e.target.value)}>{guilds.data.map((g) => <option key={g.id} value={g.id}>{g.name ?? g.id}</option>)}</select></label>
        )}
        <MdArea label={t('embedContent')} value={payload.content} max={2000} rows={3} onChange={(v) => set({ content: v })} />

        <div className="etabs">
          {payload.embeds.map((_, i) => <button type="button" key={i} className={`etab${i === active ? ' on' : ''}`} onClick={() => setActive(i)}>Embed {i + 1}</button>)}
          {payload.embeds.length < 5 && <button type="button" className="etab add" onClick={() => { set({ embeds: [...payload.embeds, blankEmbed()] }); setActive(payload.embeds.length); }}>+ {t('embedAdd')}</button>}
        </div>
        {cur ? <EmbedForm key={active} e={cur} set={setEmbed} /> : <p className="muted">—</p>}
        {cur && <button type="button" className="link danger" onClick={() => { set({ embeds: payload.embeds.filter((_, i) => i !== active) }); setActive(0); }}>{t('embedRemove')}</button>}

        <Section title={`${t('embedButtons')} (${payload.buttons.length}/5)`} open={payload.buttons.length > 0}>
          {payload.buttons.map((b, i) => (
            <div className="row" key={i}>
              <input className="input" style={{ maxWidth: 200 }} placeholder={t('embedButtonLabel')} maxLength={80} value={b.label} onChange={(e) => set({ buttons: payload.buttons.map((x, n) => (n === i ? { ...x, label: e.target.value } : x)) })} />
              <input className="input grow" type="url" placeholder="https://…" value={b.url} onChange={(e) => set({ buttons: payload.buttons.map((x, n) => (n === i ? { ...x, url: e.target.value } : x)) })} />
              <button type="button" className="icon" onClick={() => set({ buttons: payload.buttons.filter((_, n) => n !== i) })}>✕</button>
            </div>
          ))}
          {payload.buttons.length < 5 && <button type="button" className="btn ghost" onClick={() => set({ buttons: [...payload.buttons, { label: '', url: 'https://' }] })}>+ {t('embedAddButton')}</button>}
        </Section>

        <Section title={t('embedJson')}>
          <textarea className="input mono" rows={10} value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
          <div className="row"><button type="button" className="btn ghost" onClick={applyJson}>{t('embedJsonApply')}</button></div>
        </Section>

        <div className="actionbar">
          <select className="input" value={channelId} onChange={(e) => setChannelId(e.target.value)} aria-label={t('embedChannel')}>
            <option value="">{t('embedChannel')}…</option>
            {meta.data?.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
          </select>
          <button type="button" className="btn primary" disabled={busy || !channelId} onClick={send}>{messageId ? L('Send as a new message') : t('embedSend')}</button>
          {messageId && <button type="button" className="btn primary" disabled={busy} onClick={update}>{t('embedUpdate')}</button>}
          <button type="button" className="btn ghost" disabled={busy} onClick={saveDraft}>{t('embedSaveDraft')}</button>
          {jumpUrl && <a className="btn ghost" href={jumpUrl} target="_blank" rel="noopener noreferrer">{t('openInDiscord')}</a>}
          {!isNew && <button type="button" className="link danger" onClick={remove}>{t('delete')}</button>}
          {status?.ok && <span className="ok">✓ {status.ok}</span>}
          {status?.err && <span className="bad">{status.err}</span>}
        </div>
      </form>

      <aside className="editor-preview">
        <h4>{t('embedPreview')}</h4>
        <MessagePreview payload={payload} botName={site.bot?.name ?? t('embedBot')} botAvatar={site.bot?.avatar ?? site.guild.icon} />
      </aside>
    </div>
  );
}

// ---- List page -------------------------------------------------------------------
export function EmbedList() {
  const { t, locale } = useApp();
  const nav = useNavigate();
  const { data, loading, reload } = useAsync(() => api('/admin/embeds'), []);
  const [link, setLink] = useState('');
  const [err, setErr] = useState(null);
  if (loading) return <Loading />;
  const importIt = async (e) => {
    e.preventDefault(); setErr(null);
    try { nav(`/admin/embeds/${(await api('/admin/embeds/import', { method: 'POST', body: { link } })).id}`); } catch (x) { setErr(errText(x)); }
  };
  const duplicate = async (r) => {
    const full = await api(`/admin/embeds/${r.id}`);
    const c = await api('/admin/embeds', { method: 'POST', body: { guildId: full.guildId, name: `${full.name} (2)`, payload: full.payload } });
    nav(`/admin/embeds/${c.id}`);
  };
  return (
    <>
      <h3>{t('embedTemplates')}</h3>
      <div className="grid templates">
        {Object.keys(TEMPLATES).map((k) => <button key={k} className="card tpl" onClick={() => nav('/admin/embeds/new', { state: { template: k } })}><strong>{t(k)}</strong></button>)}
      </div>
      <h3>{t('embeds')}</h3>
      <div className="list">
        {data.length === 0 && <p className="muted">{t('noPosts')}</p>}
        {data.map((r) => (
          <div key={r.id} className="row-card">
            <Link to={`/admin/embeds/${r.id}`} className="grow"><strong>{r.name}</strong> {r.messageId && <span className="pill on">{t('embedStatusSent')}</span>} <span className="muted">{fmtDate(r.updatedAt, locale)}</span></Link>
            <button className="link" onClick={() => duplicate(r)}>{t('copy')}</button>
            <button className="link danger" onClick={async () => { if (confirm(`${t('delete')}?`)) { await api(`/admin/embeds/${r.id}`, { method: 'DELETE' }); reload(); } }}>{t('delete')}</button>
          </div>
        ))}
      </div>
      <form className="form card pad" onSubmit={importIt}>
        <label>{t('embedImport')}<small>{t('embedImportHint')}</small>
          <input className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://discord.com/channels/…" required />
        </label>
        {err && <div className="alert">{err}</div>}
        <div className="row"><button className="btn ghost">{t('embedImportBtn')}</button></div>
      </form>
    </>
  );
}
