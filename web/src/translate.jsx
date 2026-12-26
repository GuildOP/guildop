import { useEffect, useState } from 'react';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Icon } from './icons.jsx';
import { PageBuilder } from './page-builder.jsx';
import { Suggestions, useContent } from './suggest.jsx';

// The same text in more languages. The usual form (children) is in the language of the site; picking another one
// shows the fields that can be translated, with the usual text beside them. An empty field shows the usual text.
// fields: [{ key, label, max, rows, mono, ideas }], where ideas is (content of that language) => suggestions.
export function Languages({ kind, id, fields, original, onSaved, children }) {
  const { site, L } = useApp();
  const main = site.settings.locale;
  const [lang, setLang] = useState(main);
  const [done, setDone] = useState(null); // { fr: { title, body } }
  useEffect(() => { let old = false; api(`/admin/translations/${kind}/${id}`).then((d) => { if (!old) setDone(d); }, () => {}); return () => { old = true; }; }, [kind, id]);
  const saved = (code, data) => { setDone((d) => { const next = { ...d, [code]: data }; if (!Object.keys(data).length) delete next[code]; return next; }); onSaved?.(); };
  return (
    <>
      <div className="langbar">
        <Icon name="globe" />
        <label>{L('Language of this text')}
          <select className="input" value={lang} onChange={(e) => setLang(e.target.value)} disabled={!done}>
            {[...site.languages].sort((a, b) => (b.code === main) - (a.code === main)).map((l) => <option key={l.code} value={l.code}>{l.name}{l.code === main ? ` (${L('language of the site')})` : done?.[l.code] ? ' ✓' : ''}</option>)}
          </select>
        </label>
        <small className="muted">{L('Each language you fill gets its own address, so search engines show it to people who speak it.')}</small>
      </div>
      {lang === main ? children : <Translation key={lang} {...{ kind, id, lang, fields, original }} start={done[lang] ?? {}} onSaved={saved} />}
    </>
  );
}

function Translation({ kind, id, lang, fields, original, start, onSaved }) {
  const { t, L } = useApp();
  const content = useContent(lang);
  const [v, setV] = useState(start);
  const [s, setS] = useState(null); // null, 'busy', 'ok' or what went wrong
  const set = (k, val) => { setS(null); setV({ ...v, [k]: val }); };
  const submit = async (e) => {
    e.preventDefault();
    setS('busy');
    try {
      const data = await api(`/admin/translations/${kind}/${id}/${lang}`, { method: 'PUT', body: Object.fromEntries(fields.map((f) => [f.key, v[f.key] ?? ''])) });
      setV(data); onSaved(lang, data); setS('ok');
    } catch (x) { setS(x.data?.issues?.[0] ? `${x.data.issues[0].path}: ${x.data.issues[0].message}` : x.message); }
  };
  return (
    <form className="form" onSubmit={submit}>
      {fields.map((f) => {
        const Tag = f.rows ? 'textarea' : 'input';
        return (
          <div key={f.key} className="field">
            <label htmlFor={`tr-${f.key}`}>{f.label}</label>
            {f.builder ? <PageBuilder lang={lang} value={v[f.key] ?? ''} onChange={(x) => set(f.key, x)} onKit={(k) => { setS(null); setV({ ...v, body: k.body, title: v.title || k.title }); }} /> : <Tag id={`tr-${f.key}`} lang={lang} dir="auto" className={`input${f.mono ? ' mono' : ''}`} rows={f.rows} maxLength={f.max} value={v[f.key] ?? ''} placeholder={original[f.key]} onChange={(e) => set(f.key, e.target.value)} />}
            <span className="under">
              <Suggestions items={f.ideas?.(content)} filled={!!v[f.key]} onPick={(x) => (typeof x === 'object' ? (setS(null), setV({ ...v, ...x })) : set(f.key, x))} />
              {!v[f.key] && original[f.key] && <button type="button" className="var" onClick={() => set(f.key, original[f.key])}>{L('Copy the usual text')}</button>}
            </span>
          </div>
        );
      })}
      <div className="row"><button className="btn primary" disabled={s === 'busy'}>{t('save')}</button>{s === 'ok' ? <span className="ok" role="status">✓ {t('saved')}</span> : s && s !== 'busy' && <span className="bad" role="alert">{s}</span>}</div>
      <small className="muted">{L('Leave everything empty to remove this language.')}</small>
    </form>
  );
}
