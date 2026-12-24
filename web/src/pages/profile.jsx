import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Loading, PageHeader, ErrorView } from '../ui.jsx';

export default function Profile() {
  const { me, t, locale, reloadMe } = useApp();
  const [p, setP] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (me.user) api('/me/profile').then(setP).catch(setError);
  }, [me.user]);

  if (!me.user) return <ErrorView error={{ status: 401 }} />;
  if (error) return <ErrorView error={error} />;
  if (!p) return <Loading />;
  const set = (k, v) => { setSaved(false); setP({ ...p, [k]: v }); };
  const setLink = (i, k, v) => set('links', p.links.map((l, n) => (n === i ? { ...l, [k]: v } : l)));

  const save = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api('/me/profile', { method: 'PUT', body: { ...p, accent: p.accent || null } });
      setSaved(true);
    } catch (err) {
      setError(err);
    }
  };
  const del = async () => {
    if (!confirm(t('deleteConfirm'))) return;
    const { kept } = await api('/me', { method: 'DELETE' });
    if (kept?.length) alert(`${t('keptData')}\n${kept.map((k) => `- ${k.about[locale] ?? k.about.en}`).join('\n')}`);
    await reloadMe();
    location.assign('/');
  };

  return (
    <>
      <PageHeader icon="@" title={t('settings')}>
        <Link to={`/members/${me.user.id}`} className="btn ghost">{me.user.username}</Link>
      </PageHeader>
      <form className="content narrow form" onSubmit={save}>
        <label>{t('bio')} <small>({t('mdHelp')})</small>
          <textarea className="input" rows={5} maxLength={500} value={p.bio} onChange={(e) => set('bio', e.target.value)} />
        </label>
        <label>{t('accent')}
          <span className="row">
            <input type="color" value={p.accent ?? '#5865f2'} onChange={(e) => set('accent', e.target.value)} />
            {p.accent && <button type="button" className="link" onClick={() => set('accent', null)}>✕</button>}
          </span>
        </label>
        <fieldset>
          <legend>{t('links')}</legend>
          {p.links.map((l, i) => (
            <div className="row" key={i}>
              <input className="input" placeholder={t('label')} maxLength={30} value={l.label} onChange={(e) => setLink(i, 'label', e.target.value)} required />
              <input className="input grow" placeholder="https://…" type="url" value={l.url} onChange={(e) => setLink(i, 'url', e.target.value)} required />
              <button type="button" className="icon" onClick={() => set('links', p.links.filter((_, n) => n !== i))}>✕</button>
            </div>
          ))}
          {p.links.length < 5 && <button type="button" className="btn ghost" onClick={() => set('links', [...p.links, { label: '', url: 'https://' }])}>{t('addLink')}</button>}
        </fieldset>
        <label className="check"><input type="checkbox" checked={p.showStats} onChange={(e) => set('showStats', e.target.checked)} /> {t('showStats')}</label>
        {error && <div className="alert">{t('serverError')}</div>}
        <div className="row">
          <button className="btn primary">{t('save')}</button>
          {saved && <span className="ok">✓ {t('saved')}</span>}
        </div>
        <hr />
        <div className="row">
          <a className="btn ghost" href="/api/me/export">{t('downloadData')}</a>
          <button type="button" className="btn danger" onClick={del}>{t('deleteAccount')}</button>
        </div>
      </form>
    </>
  );
}
