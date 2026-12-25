import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { FAMILIES, FAMILY, ICON, ICON_DEFAULT, PACKS } from '../modules-meta.js';

const familyOf = (m) => FAMILY[m.name] ?? 'extra';
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[name] ?? ICON_DEFAULT} /></svg>;

export function Store() {
  const { t, locale } = useApp();
  const L = (en, fr) => (locale === 'fr' ? fr : en);
  const pick = (o) => o?.[locale] ?? o?.en;
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(null);
  const [show, setShow] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  const [restarted, setRestarted] = useState(false);
  const load = () => api('/admin/store').then(setData);
  useEffect(() => { load().catch(setErr); }, []);
  if (err && !data) return <div className="alert" role="alert">{t('storeUnavailable')} ({err.message ?? err.status})</div>;
  if (!data) return <div className="center-block"><div className="spinner" /></div>;

  const act = async (key, fn) => {
    setBusy(key); setErr(null); setRestarted(false);
    try { await fn(); await load(); return true; } catch (e) { setErr(e); return false; } finally { setBusy(null); }
  };
  const install = (m) => act(m.name, () => api(`/admin/store/${m.name}/install`, { method: 'POST' }));
  const remove = (m, erase) => act(m.name, () => api(`/admin/store/${m.name}${erase ? '?erase=1' : ''}`, { method: 'DELETE' }));
  const restart = async () => { if (await act('restart', () => api('/admin/restart', { method: 'POST' }))) setRestarted(true); };

  const q = query.trim().toLowerCase();
  const updates = data.items.filter((m) => m.update);
  const updateAll = () => act('updates', async () => { for (const m of updates) await api(`/admin/store/${m.name}/install`, { method: 'POST' }); });
  const missing = (p) => p.modules.map((n) => data.items.find((m) => m.name === n)).filter((m) => m && !m.installed);
  const installPack = (p) => act(p.key, async () => { for (const m of missing(p)) await api(`/admin/store/${m.name}/install`, { method: 'POST' }); });
  const pending = data.items.filter((m) => m.pending).length;
  const inShow = (m) => show === 'all' || (show === 'in' ? m.installed : show === 'up' ? m.update : familyOf(m) === show);
  const found = data.items.filter((m) => inShow(m) && (!q || `${m.name} ${pick(m.title)} ${pick(m.description)} ${m.commands?.join(' ')}`.toLowerCase().includes(q)));
  const groups = FAMILIES.map(([k, label]) => [k, label, found.filter((m) => familyOf(m) === k)]).filter(([, , list]) => list.length);
  const families = FAMILIES.filter(([k]) => data.items.some((m) => familyOf(m) === k));
  const filters = [
    ['all', L('All', 'Tous'), data.items.length],
    ...families.map(([k, label]) => [k, pick(label), data.items.filter((m) => familyOf(m) === k).length]),
    ['in', L('Installed', 'Installés'), data.items.filter((m) => m.installed).length],
    ...(updates.length ? [['up', L('Updates', 'Mises à jour'), updates.length]] : []),
  ];
  const stateOf = (m) => m.pending === 'add' ? ['wait', L('Ready after the restart', 'Prêt après le redémarrage')]
    : m.pending === 'remove' ? ['wait', L('Gone after the restart', 'Retiré après le redémarrage')]
      : m.pending === 'update' ? ['wait', L('Updated after the restart', 'À jour après le redémarrage')]
        : m.installed ? ['in', L('Installed', 'Installé')] : null;
  const main = (m) => m.update ? <button type="button" className="btn primary" disabled={!!busy} onClick={() => install(m)}>{busy === m.name ? '…' : L('Update', 'Mettre à jour')}</button>
    : !m.installed ? <button type="button" className="btn primary" disabled={!!busy} onClick={() => install(m)}>{busy === m.name ? '…' : t('install')}</button> : null;
  const current = open && data.items.find((m) => m.name === open);

  return (
    <div className="shop">
      <h2>{t('store')}</h2>
      <p className="muted">{L('Pick what you need, then restart the bot once. Your settings are in Modules.', 'Choisis ce qu’il te faut, puis redémarre le bot une seule fois. Les réglages sont dans Modules.')}</p>
      <input className="input shop-search" type="search" aria-label={t('stSearch')} placeholder={L('Search: tickets, twitch, /poll…', 'Chercher : tickets, twitch, /poll…')} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="shop-filters" role="group" aria-label={L('Show', 'Afficher')}>
        {filters.map(([k, label, n]) => <button type="button" key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{label} <span>{n}</span></button>)}
      </div>
      {err && <div className="alert" role="alert">{err.message}</div>}
      {data.errors.map((e) => <div className="alert" key={e.name}>{e.name}: {e.error}</div>)}
      {updates.length > 0 && show !== 'in' && <div className="shop-up"><span>{updates.length === 1 ? L('1 update is ready.', '1 mise à jour est prête.') : L(`${updates.length} updates are ready.`, `${updates.length} mises à jour sont prêtes.`)}</span><button type="button" className="btn" disabled={!!busy} onClick={updateAll}>{busy === 'updates' ? '…' : L('Update all', 'Tout mettre à jour')}</button></div>}
      {show === 'all' && !q && (
        <section aria-labelledby="packs-t">
          <h3 id="packs-t">{L('Starter packs', 'Ensembles de départ')}</h3>
          <div className="shop-packs">{PACKS.map((p) => { const n = missing(p).length; return (
            <button type="button" key={p.key} disabled={!!busy || !n} onClick={() => installPack(p)}><b>{pick(p.title)}</b><small>{pick(p.text)}<br />{busy === p.key ? L('Installing…', 'Installation…') : n ? L(`Installs ${n} modules`, `Installe ${n} modules`) : L('All installed', 'Tout est installé')}</small></button>); })}</div>
        </section>
      )}
      {groups.map(([k, label, list]) => (
        <section key={k} className={`shop-group fam-${k}`}>
          <h3>{pick(label)}</h3>
          <div className="shop-grid">
            {list.map((m) => {
              const state = stateOf(m);
              return (
                <article className="shop-card" key={m.name}>
                  <span className="shop-ico"><Icon name={m.name} /></span>
                  <div className="shop-text">
                    <h4><button type="button" onClick={() => setOpen(m.name)}>{pick(m.title)}</button></h4>
                    <p>{pick(m.description)}</p>
                  </div>
                  <div className="shop-foot">{state ? <span className={`shop-state ${state[0]}`}>{state[1]}</span> : <span className="shop-more" aria-hidden="true">{L('Details', 'Détails')}</span>}{main(m)}</div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {!found.length && <div className="empty">{t('modNone')}</div>}
      {data.restartNeeded ? (
        <div className="shop-bar" role="status">
          <span><b>{pending > 1 ? L(`${pending} changes waiting.`, `${pending} changements en attente.`) : L('1 change waiting.', '1 changement en attente.')}</b> {L('The bot is away for a few seconds, the website stays up.', 'Le bot s’absente quelques secondes, le site reste en ligne.')}</span>
          <button type="button" className="btn primary" disabled={!!busy} onClick={restart}>{busy === 'restart' ? L('Restarting…', 'Redémarrage…') : L('Restart the bot', 'Redémarrer le bot')}</button>
        </div>
      ) : restarted && <div className="shop-bar" role="status"><span><b>{L('Done.', 'C’est fait.')}</b> {L('Now turn your modules on.', 'Maintenant, active tes modules.')}</span><Link className="btn primary" to="/admin/modules">{L('Open Modules', 'Ouvrir Modules')}</Link></div>}
      {current && <Details m={current} {...{ L, pick, t, main, busy }} state={stateOf(current)} remove={remove} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Details({ m, L, pick, t, main, busy, state, remove, onClose }) {
  const ref = useRef(null);
  const [sure, setSure] = useState(false);
  useEffect(() => { ref.current.showModal(); }, []);
  const steps = pick(m.setup) ?? [];
  return (
    <dialog ref={ref} className={`shop-dlg fam-${familyOf(m)}`} aria-labelledby="shop-t" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="shop-in">
        <header><span className="shop-ico"><Icon name={m.name} /></span><div><h3 id="shop-t">{pick(m.title)}</h3><span className="muted small">v{m.version}{state && ` · ${state[1]}`}</span></div><button type="button" className="shop-x" aria-label={L('Close', 'Fermer')} onClick={() => ref.current.close()}>×</button></header>
        <p>{pick(m.description)}</p>
        {steps.length > 0 && <><h4>{t('howToSetup')}</h4><ol>{steps.map((x) => <li key={x}>{x}</li>)}</ol></>}
        {m.commands?.length > 0 && <><h4>{L('Commands', 'Commandes')}</h4><p className="shop-tags">{m.commands.map((c) => <code key={c}>{c}</code>)}</p></>}
        {m.botPermissions?.length > 0 && <><h4>{t('needsPerms')}</h4><p className="muted">{m.botPermissions.join(', ')}</p></>}
        <footer>
          {main(m)}
          {m.installed && m.active && !m.pending && <Link className="btn" to="/admin/modules">{L('Open Modules', 'Ouvrir Modules')}</Link>}
          {m.installed && !sure && <button type="button" className="btn ghost" onClick={() => setSure(true)}>{t('uninstall')}</button>}
        </footer>
        {m.installed && sure && <div className="shop-sure"><p>{L('Keep its settings and data for later, or erase them for good?', 'Garder ses réglages et ses données pour plus tard, ou les effacer pour de bon ?')}</p><button type="button" className="btn" disabled={!!busy} onClick={() => { remove(m, false); setSure(false); }}>{t('removeKeep')}</button><button type="button" className="btn danger" disabled={!!busy} onClick={() => { remove(m, true); setSure(false); }}>{t('removeErase')}</button></div>}
      </div>
    </dialog>
  );
}
