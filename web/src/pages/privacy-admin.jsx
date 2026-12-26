import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { ErrorView, Loading, useAsync } from '../ui.jsx';

// Admin > Privacy: what Quebec's Law 25 asks of whoever runs the server, in one place.
const today = () => new Date().toISOString().slice(0, 10);
const BLANK = { happenedAt: '', knownAt: '', description: '', data: '', people: 0, serious: false, notified: '', measures: '' };

export function PrivacyAdmin() {
  const { site, reloadSite, locale, L } = useApp();
  const { data, error, loading, reload } = useAsync(() => api('/admin/privacy'), []);
  const [v, setV] = useState(() => Object.fromEntries(['privacyOfficer', 'privacyEmail', 'dataLocation', 'leaveDays', 'modDays', 'privacyExtra'].map((k) => [k, site.settings[k]])));
  const [msg, setMsg] = useState(null);
  if (loading) return <Loading />;
  if (!data) return <ErrorView error={error} />;
  const set = (k, val) => setV({ ...v, [k]: val });
  const save = async (e) => {
    e.preventDefault();
    setMsg('…');
    try { await api('/admin/settings', { method: 'PUT', body: v }); await reloadSite(); await reload(); setMsg('ok'); } catch (x) { setMsg(x.data?.issues?.[0] ? `${x.data.issues[0].path}: ${x.data.issues[0].message}` : x.message); }
  };
  const checks = [
    ['officer', L('A person in charge is named, with an email')],
    ['location', L('The place where the data is kept is written down')],
    ['retention', L('Data is erased after a delay')],
    ['command', L('Members can use /privacy on every server')],
    ['https', L('The site uses https')],
  ];
  return (
    <>
      <h2>{L('Privacy (Law 25)')}</h2>
      <p className="muted">{L('Your privacy page is written for you from the modules that are on.')} <Link to="/p/privacy">{L('Read it')}</Link></p>
      <ul className="pv-checks">{checks.map(([k, label]) => <li key={k} className={data.checks[k] ? 'yes' : 'no'}><b aria-hidden="true">{data.checks[k] ? '✓' : '!'}</b><span className="sr-only">{data.checks[k] ? L('Done:') : L('To do:')}</span> {label}</li>)}</ul>
      <p className="muted small">{L('This list covers what the software can check. It is not legal advice, and it does not replace the privacy assessment you must do yourself.')}</p>

      <form className="form" onSubmit={save}>
        <label>{L('Person in charge of personal information')}<input className="input" value={v.privacyOfficer} maxLength={100} onChange={(e) => set('privacyOfficer', e.target.value)} /><small>{L('Name or title. By law it is the owner, unless they named someone else in writing.')}</small></label>
        <label>{L('Their email (public)')}<input className="input" type="email" value={v.privacyEmail} maxLength={200} onChange={(e) => set('privacyEmail', e.target.value)} /></label>
        <label>{L('Where the server is')}<input className="input" value={v.dataLocation} maxLength={200} placeholder={L('Host, city, country')} onChange={(e) => set('dataLocation', e.target.value)} /></label>
        <div className="pv-two">
          <label>{L('Erase the data of people who left after (days, 0 = never)')}<input className="input" type="number" min={0} max={3650} value={v.leaveDays} onChange={(e) => set('leaveDays', Number(e.target.value))} /></label>
          <label>{L('Erase moderation records after (days, 0 = never)')}<input className="input" type="number" min={0} max={3650} value={v.modDays} onChange={(e) => set('modDays', Number(e.target.value))} /></label>
        </div>
        <label>{L('Your own text, shown first on the page (optional, Markdown)')}<textarea className="input" rows={4} maxLength={10000} value={v.privacyExtra} onChange={(e) => set('privacyExtra', e.target.value)} /></label>
        <div className="row"><button className="btn primary">{L('Save')}</button>{msg === 'ok' ? <span className="ok" role="status">✓ {L('Saved')}</span> : msg && msg !== '…' && <span className="bad" role="alert">{msg}</span>}</div>
      </form>

      <h3>{L('What is kept right now')}</h3>
      <div className="pv-table"><table>
        <thead><tr><th>{L('Data')}</th><th>{L('Lines')}</th><th>{L('On request')}</th></tr></thead>
        <tbody>{data.stored.map((d) => <tr key={d.module + d.label.en}><td>{L(d.label)}</td><td>{d.rows}</td><td>{{ delete: L('erased'), anonymize: L('name removed'), keep: L('kept, for safety') }[d.onDelete]}</td></tr>)}</tbody>
      </table></div>

      <h3>{L('Backups')}</h3>
      <p className="muted">{data.backup.at ? L('Last backup:') + ' ' + new Date(data.backup.at * 1000).toLocaleString(locale) + '. ' : ''}{data.backup.days ? L('One copy a day, kept {days} days on the server.', { days: data.backup.days }) : L('Daily backups are off.')}</p>
      {data.backup.owner && <p><a className="btn" href="/api/admin/backup" download>{L('Download the database')}</a> <span className="muted small">{L('It holds the data of your members: keep it somewhere safe. It works on any other GuildOP.')}</span></p>}

      <Person L={L} />
      <Incidents L={L} list={data.incidents} reload={reload} />
    </>
  );
}

// Someone who writes by email, or who already left the server.
function Person({ L }) {
  const [id, setId] = useState('');
  const [msg, setMsg] = useState(null);
  const ok = /^\d{17,20}$/.test(id);
  const erase = async () => {
    if (!confirm(L('Erase everything about {id}? This cannot be undone.', { id }))) return;
    try {
      const r = await api(`/admin/privacy/person/${id}`, { method: 'DELETE' });
      setMsg(r.kept.length ? `${L('Erased. Kept:')} ${r.kept.map((k) => L(k.about)).join('; ')}` : L('Erased.'));
    } catch (e) { setMsg(e.message); }
  };
  return (
    <>
      <h3>{L('Answer a request')}</h3>
      <p className="muted">{L('Members do it alone with /privacy. Use this for someone who writes to you. Check who they are first, and answer within 30 days.')}</p>
      <div className="row">
        <input className="input" inputMode="numeric" aria-label={L('Discord ID of the person')} placeholder={L('Discord ID')} value={id} onChange={(e) => { setId(e.target.value.trim()); setMsg(null); }} />
        {ok ? <a className="btn ghost" href={`/api/admin/privacy/person/${id}`}>{L('Download their data')}</a> : <button type="button" className="btn ghost" disabled>{L('Download their data')}</button>}
        <button type="button" className="btn danger" disabled={!ok} onClick={erase}>{L('Erase')}</button>
      </div>
      {msg && <p role="status">{msg}</p>}
    </>
  );
}

function Incidents({ L, list, reload }) {
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState(null);
  const set = (k, v) => setEdit({ ...edit, [k]: v });
  const save = async (e) => {
    e.preventDefault();
    const { id, ...body } = edit;
    try { await api(`/admin/privacy/incidents${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body }); setEdit(null); setErr(null); await reload(); } catch (x) { setErr(x.data?.issues?.[0]?.message ?? x.message); }
  };
  const open = (r) => setEdit(r ? { id: r.id, happenedAt: r.happened_at, knownAt: r.known_at, description: r.description, data: r.data, people: r.people, serious: !!r.serious, notified: r.notified, measures: r.measures } : { ...BLANK, happenedAt: today(), knownAt: today() });
  return (
    <>
      <h3>{L('Incident register')}</h3>
      <p className="muted">{L("Every leak, loss or access without permission goes here, even a small one. If it can cause serious harm, tell the Commission d'accès à l'information and the people concerned without delay. Keep the register five years: entries cannot be deleted.")}</p>
      <div className="list">{list.map((r) => (
        <button type="button" key={r.id} className="row-card pv-incident" onClick={() => open(r)}><span className="grow"><strong>{r.happened_at}</strong> {r.description.slice(0, 90)}</span>{r.serious ? <span className="pill">{L('serious')}</span> : null}</button>
      ))}</div>
      {list.length === 0 && <p className="muted">{L('No incident.')}</p>}
      {!edit ? <button type="button" className="btn ghost" onClick={() => open(null)}>+ {L('Add an incident')}</button> : (
        <form className="form card pad" onSubmit={save}>
          <div className="pv-two">
            <label>{L('When it happened')}<input className="input" type="date" required value={edit.happenedAt} onChange={(e) => set('happenedAt', e.target.value)} /></label>
            <label>{L('When you learned of it')}<input className="input" type="date" required value={edit.knownAt} onChange={(e) => set('knownAt', e.target.value)} /></label>
          </div>
          <label>{L('What happened')}<textarea className="input" rows={3} required value={edit.description} onChange={(e) => set('description', e.target.value)} /></label>
          <label>{L('Which personal information')}<input className="input" value={edit.data} onChange={(e) => set('data', e.target.value)} /></label>
          <label>{L('Number of people')}<input className="input" type="number" min={0} value={edit.people} onChange={(e) => set('people', Number(e.target.value))} /></label>
          <label className="check"><input type="checkbox" checked={edit.serious} onChange={(e) => set('serious', e.target.checked)} /> {L('Risk of serious harm')}</label>
          <label>{L('Who was told, and when')}<input className="input" value={edit.notified} onChange={(e) => set('notified', e.target.value)} /></label>
          <label>{L('What you did about it')}<textarea className="input" rows={3} value={edit.measures} onChange={(e) => set('measures', e.target.value)} /></label>
          {err && <div className="alert" role="alert">{err}</div>}
          <div className="row"><button className="btn primary">{L('Save')}</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>{L('Cancel')}</button></div>
        </form>
      )}
    </>
  );
}
