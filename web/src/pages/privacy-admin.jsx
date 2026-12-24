import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Loading, useAsync } from '../ui.jsx';

// Admin > Privacy: what Quebec's Law 25 asks of whoever runs the server, in one place.
const today = () => new Date().toISOString().slice(0, 10);
const BLANK = { happenedAt: '', knownAt: '', description: '', data: '', people: 0, serious: false, notified: '', measures: '' };

export function PrivacyAdmin() {
  const { site, reloadSite, locale } = useApp();
  const L = (en, fr) => (locale === 'fr' ? fr : en);
  const { data, loading, reload } = useAsync(() => api('/admin/privacy'), []);
  const [v, setV] = useState(site.settings);
  const [msg, setMsg] = useState(null);
  if (loading) return <Loading />;
  const set = (k, val) => setV({ ...v, [k]: val });
  const save = async (e) => {
    e.preventDefault();
    setMsg('…');
    try { await api('/admin/settings', { method: 'PUT', body: v }); await reloadSite(); await reload(); setMsg('ok'); } catch (x) { setMsg(x.data?.issues?.[0] ? `${x.data.issues[0].path}: ${x.data.issues[0].message}` : x.message); }
  };
  const checks = [
    ['officer', L('A person in charge is named, with an email', 'Une personne responsable est nommée, avec un courriel')],
    ['location', L('The place where the data is kept is written down', "L'endroit où les données sont conservées est indiqué")],
    ['retention', L('Data is erased after a delay', 'Les données sont effacées après un délai')],
    ['command', L('Members can use /privacy on every server', 'Les membres peuvent utiliser /privacy sur chaque serveur')],
    ['https', L('The site uses https', 'Le site utilise https')],
  ];
  return (
    <>
      <h2>{L('Privacy (Law 25)', 'Confidentialité (Loi 25)')}</h2>
      <p className="muted">{L('Your privacy page is written for you from the modules that are on.', 'Ta page de confidentialité est écrite pour toi à partir des modules actifs.')} <Link to="/p/privacy">{L('Read it', 'La lire')}</Link></p>
      <ul className="pv-checks">{checks.map(([k, label]) => <li key={k} className={data.checks[k] ? 'yes' : 'no'}><b aria-hidden="true">{data.checks[k] ? '✓' : '!'}</b><span className="sr-only">{data.checks[k] ? L('Done:', 'Fait :') : L('To do:', 'À faire :')}</span> {label}</li>)}</ul>
      <p className="muted small">{L('This list covers what the software can check. It is not legal advice, and it does not replace the privacy assessment you must do yourself.', "Cette liste couvre ce que le logiciel peut vérifier. Ce n'est pas un avis juridique, et elle ne remplace pas l'évaluation que tu dois faire toi-même.")}</p>

      <form className="form" onSubmit={save}>
        <label>{L('Person in charge of personal information', 'Personne responsable des renseignements personnels')}<input className="input" value={v.privacyOfficer} maxLength={100} onChange={(e) => set('privacyOfficer', e.target.value)} /><small>{L('Name or title. By law it is the owner, unless they named someone else in writing.', "Nom ou titre. Selon la loi, c'est le propriétaire, sauf s'il a nommé quelqu'un d'autre par écrit.")}</small></label>
        <label>{L('Their email (public)', 'Son courriel (public)')}<input className="input" type="email" value={v.privacyEmail} maxLength={200} onChange={(e) => set('privacyEmail', e.target.value)} /></label>
        <label>{L('Where the server is', 'Où se trouve le serveur')}<input className="input" value={v.dataLocation} maxLength={200} placeholder={L('Host, city, country', 'Hébergeur, ville, pays')} onChange={(e) => set('dataLocation', e.target.value)} /></label>
        <div className="pv-two">
          <label>{L('Erase the data of people who left after (days, 0 = never)', 'Effacer les données des personnes parties après (jours, 0 = jamais)')}<input className="input" type="number" min={0} max={3650} value={v.leaveDays} onChange={(e) => set('leaveDays', Number(e.target.value))} /></label>
          <label>{L('Erase moderation records after (days, 0 = never)', 'Effacer les dossiers de modération après (jours, 0 = jamais)')}<input className="input" type="number" min={0} max={3650} value={v.modDays} onChange={(e) => set('modDays', Number(e.target.value))} /></label>
        </div>
        <label>{L('Your own text, shown first on the page (optional, Markdown)', 'Ton propre texte, affiché en premier sur la page (optionnel, Markdown)')}<textarea className="input" rows={4} maxLength={10000} value={v.privacyExtra} onChange={(e) => set('privacyExtra', e.target.value)} /></label>
        <div className="row"><button className="btn primary">{L('Save', 'Enregistrer')}</button>{msg === 'ok' ? <span className="ok" role="status">✓ {L('Saved', 'Enregistré')}</span> : msg && msg !== '…' && <span className="bad" role="alert">{msg}</span>}</div>
      </form>

      <h3>{L('What is kept right now', 'Ce qui est conservé en ce moment')}</h3>
      <div className="pv-table"><table>
        <thead><tr><th>{L('Data', 'Donnée')}</th><th>{L('Lines', 'Lignes')}</th><th>{L('On request', 'Sur demande')}</th></tr></thead>
        <tbody>{data.stored.map((d) => <tr key={d.module + d.label.en}><td>{d.label[locale] ?? d.label.en}</td><td>{d.rows}</td><td>{{ delete: L('erased', 'effacé'), anonymize: L('name removed', 'nom retiré'), keep: L('kept, for safety', 'conservé, pour la sécurité') }[d.onDelete]}</td></tr>)}</tbody>
      </table></div>

      <h3>{L('Backups', 'Sauvegardes')}</h3>
      <p className="muted">{data.backup.at ? L('Last backup:', 'Dernière sauvegarde :') + ' ' + new Date(data.backup.at * 1000).toLocaleString(locale) + '. ' : ''}{data.backup.days ? L(`One copy a day, kept ${data.backup.days} days on the server.`, `Une copie par jour, gardée ${data.backup.days} jours sur le serveur.`) : L('Daily backups are off.', 'Les sauvegardes quotidiennes sont désactivées.')}</p>
      {data.backup.owner && <p><a className="btn" href="/api/admin/backup" download>{L('Download the database', 'Télécharger la base de données')}</a> <span className="muted small">{L('It holds the data of your members: keep it somewhere safe. It works on any other GuildOP.', 'Elle contient les données de tes membres : garde-la en lieu sûr. Elle fonctionne sur tout autre GuildOP.')}</span></p>}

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
    if (!confirm(L(`Erase everything about ${id}? This cannot be undone.`, `Effacer tout ce qui concerne ${id} ? Impossible d'annuler.`))) return;
    try {
      const r = await api(`/admin/privacy/person/${id}`, { method: 'DELETE' });
      setMsg(r.kept.length ? `${L('Erased. Kept:', 'Effacé. Conservé :')} ${r.kept.map((k) => L(k.about.en, k.about.fr)).join('; ')}` : L('Erased.', 'Effacé.'));
    } catch (e) { setMsg(e.message); }
  };
  return (
    <>
      <h3>{L('Answer a request', 'Répondre à une demande')}</h3>
      <p className="muted">{L('Members do it alone with /privacy. Use this for someone who writes to you. Check who they are first, and answer within 30 days.', "Les membres le font seuls avec /privacy. Sers-t'en pour quelqu'un qui t'écrit. Vérifie d'abord son identité, et réponds dans les 30 jours.")}</p>
      <div className="row">
        <input className="input" inputMode="numeric" aria-label={L('Discord ID of the person', 'Identifiant Discord de la personne')} placeholder={L('Discord ID', 'Identifiant Discord')} value={id} onChange={(e) => { setId(e.target.value.trim()); setMsg(null); }} />
        {ok ? <a className="btn ghost" href={`/api/admin/privacy/person/${id}`}>{L('Download their data', 'Télécharger ses données')}</a> : <button type="button" className="btn ghost" disabled>{L('Download their data', 'Télécharger ses données')}</button>}
        <button type="button" className="btn danger" disabled={!ok} onClick={erase}>{L('Erase', 'Effacer')}</button>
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
      <h3>{L('Incident register', 'Registre des incidents')}</h3>
      <p className="muted">{L('Every leak, loss or access without permission goes here, even a small one. If it can cause serious harm, tell the Commission d\'accès à l\'information and the people concerned without delay. Keep the register five years: entries cannot be deleted.', "Chaque fuite, perte ou accès non autorisé s'inscrit ici, même petit. S'il peut causer un préjudice sérieux, avise sans délai la Commission d'accès à l'information et les personnes touchées. Garde le registre cinq ans : les entrées ne peuvent pas être supprimées.")}</p>
      <div className="list">{list.map((r) => (
        <button type="button" key={r.id} className="row-card pv-incident" onClick={() => open(r)}><span className="grow"><strong>{r.happened_at}</strong> {r.description.slice(0, 90)}</span>{r.serious ? <span className="pill">{L('serious', 'sérieux')}</span> : null}</button>
      ))}</div>
      {list.length === 0 && <p className="muted">{L('No incident.', 'Aucun incident.')}</p>}
      {!edit ? <button type="button" className="btn ghost" onClick={() => open(null)}>+ {L('Add an incident', 'Ajouter un incident')}</button> : (
        <form className="form card pad" onSubmit={save}>
          <div className="pv-two">
            <label>{L('When it happened', 'Date de l\'incident')}<input className="input" type="date" required value={edit.happenedAt} onChange={(e) => set('happenedAt', e.target.value)} /></label>
            <label>{L('When you learned of it', 'Date où tu l\'as appris')}<input className="input" type="date" required value={edit.knownAt} onChange={(e) => set('knownAt', e.target.value)} /></label>
          </div>
          <label>{L('What happened', 'Ce qui est arrivé')}<textarea className="input" rows={3} required value={edit.description} onChange={(e) => set('description', e.target.value)} /></label>
          <label>{L('Which personal information', 'Quels renseignements personnels')}<input className="input" value={edit.data} onChange={(e) => set('data', e.target.value)} /></label>
          <label>{L('Number of people', 'Nombre de personnes')}<input className="input" type="number" min={0} value={edit.people} onChange={(e) => set('people', Number(e.target.value))} /></label>
          <label className="check"><input type="checkbox" checked={edit.serious} onChange={(e) => set('serious', e.target.checked)} /> {L('Risk of serious harm', 'Risque de préjudice sérieux')}</label>
          <label>{L('Who was told, and when', 'Qui a été avisé, et quand')}<input className="input" value={edit.notified} onChange={(e) => set('notified', e.target.value)} /></label>
          <label>{L('What you did about it', 'Mesures prises')}<textarea className="input" rows={3} value={edit.measures} onChange={(e) => set('measures', e.target.value)} /></label>
          {err && <div className="alert" role="alert">{err}</div>}
          <div className="row"><button className="btn primary">{L('Save', 'Enregistrer')}</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>{L('Cancel', 'Annuler')}</button></div>
        </form>
      )}
    </>
  );
}
