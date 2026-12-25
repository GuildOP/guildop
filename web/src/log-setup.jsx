import { useState } from 'react';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Field } from './module-form.jsx';

// The setup of the Logging module: which category, who reads, which types. One private channel is made for each type
// ticked, and the settings are saved at once.
const NEW = '';
const READERS = { key: 'staffRoles', type: 'roles', max: 10, label: { en: 'Who can read the logs' }, help: { en: 'Nobody chosen: every role that can moderate or manage the server.' } };

export function LogSetup({ gid, mod, cfg, meta, dirty, onDone }) {
  const { L } = useApp();
  const types = mod.fields.filter((f) => f.type === 'channel');
  const exists = (f) => !!cfg[f.key] && meta.channels.some((c) => c.id === cfg[f.key]);
  const missing = types.filter((f) => !exists(f));
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(NEW);
  const [roles, setRoles] = useState([]);
  const [skip, setSkip] = useState([]);
  const [state, setState] = useState(null); // null, 'busy' or what went wrong
  const chosen = missing.filter((f) => !skip.includes(f.key));
  const flip = (k) => setSkip(skip.includes(k) ? skip.filter((x) => x !== k) : [...skip, k]);
  const run = async () => {
    setState('busy');
    try {
      const r = await api(`/admin/guilds/${gid}/logging/setup`, { method: 'POST', body: { category: category || null, staffRoles: roles, types: chosen.map((f) => f.key) } });
      setOpen(false); setState(null); onDone(r);
    } catch (e) { setState(e.data?.message ?? e.message); }
  };
  if (!missing.length) return null;
  return (
    <div className="mod-note log-setup">
      <div className="grow">
        <b>{L('Create the log channels')}</b> <span className="muted">{types.length - missing.length} / {types.length}</span>
        <p className="muted">{L('One private channel for each type of log, in the category you choose. You can also pick your own channels below.')}</p>
        {open && (
          <div className="form">
            <label>{L('Category')}
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value={NEW}>{L('Make a new LOGS category')}</option>
                {(meta.categories ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <Field f={READERS} value={roles} meta={meta} errors={[]} onChange={setRoles} />
            <fieldset><legend>{L('Channels to create')}</legend>
              {missing.map((f) => <label key={f.key} className="check"><input type="checkbox" checked={!skip.includes(f.key)} onChange={() => flip(f.key)} /> <span>{L(f.label)} <small className="muted">{L(f.help)}</small></span></label>)}
            </fieldset>
            {dirty && <p className="err">{L('Save or undo your changes first.')}</p>}
          </div>
        )}
        {state && state !== 'busy' && <p className="err" role="alert">{state}</p>}
      </div>
      <div className="row">
        {open && <button type="button" className="btn ghost" onClick={() => setOpen(false)}>{L('Cancel')}</button>}
        {open
          ? <button type="button" className="btn success" disabled={state === 'busy' || dirty || !chosen.length} onClick={run}>{state === 'busy' ? L('Creating…') : L('Create {n} channels', { n: chosen.length })}</button>
          : <button type="button" className="btn primary" onClick={() => setOpen(true)}>{L('Set up')}</button>}
      </div>
    </div>
  );
}
