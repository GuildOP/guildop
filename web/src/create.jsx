import { createContext, useContext, useState } from 'react';
import { api } from './api.js';
import { useApp, useSay } from './app.jsx';
import { Icon } from './icons.jsx';
import { Popover } from './ui.jsx';

// "Create" beside every channel and role field of the panel, and "Create everything" for a whole module: nobody has to
// leave the page to make a channel in Discord. A field can say what it wants with
//   create: { name: { en: 'welcome' }, private: true, readOnly: true }
// and the key of the field is enough for the others, so older modules get it too.

// { gid, mod, setMeta }: set around the settings of one module.
export const CreateCtx = createContext(null);

const TYPE = { channel: 'text', channels: 'text', voice: 'voice', voices: 'voice', category: 'category', role: 'role', roles: 'role' };
// Fields that point at what already exists, and two that a button of their module fills in its own way.
const NEVER = /^(ignored|exempt|blocked|safe|bonus|boost|noXp|remove)|^(trap|quarantineRole)$/;
const USUAL = [
  [/^(log|logChannel)$/, { en: '{name} logs' }, { private: true, logs: true }],
  [/^alertChannel$/, { en: '{name} alerts' }, { private: true, logs: true }],
  [/^reportChannel$/, { en: 'reports' }, { private: true, logs: true }],
  [/^staffChannel$/, { en: 'staff' }, { private: true }],
  [/^reviewChannel$/, { en: 'applications' }, { private: true }],
  [/^resultChannel$/, { en: 'results' }, { readOnly: true }],
  [/^announceChannel$/, { en: 'announcements' }, { readOnly: true }],
  [/^waiting$/, { en: 'Waiting room' }],
  [/^rooms$/, { en: 'Support room' }],
  [/^hubs$/, { en: '➕ Your own room' }],
  [/^(pingRoles?|alertRole|reportPing)$/, { en: '{name} ping' }],
  [/^(staffRoles|reviewerRoles|voterRoles|controlRoles|trustedRoles|creators)$/, { en: 'Staff' }],
  [/^verifiedRoles$/, { en: 'Verified' }],
  [/^acceptRoles$/, { en: 'Accepted' }],
];

// What a field would create: { type, name, private, readOnly }, or null.
export function planOf(f, mod, say) {
  const type = TYPE[f.type];
  if (!type || !say || NEVER.test(f.key)) return null;
  const title = say(mod.title);
  const [, name, how] = f.create ? [null, f.create.name, f.create] : USUAL.find(([key]) => key.test(f.key)) ?? [null, null, /\blog\b/i.test(f.label?.en) ? { private: true, logs: true } : {}];
  const called = name ? say(name, { name: title }) : type === 'role' ? '' : title;
  return { type, name: type === 'text' ? called.toLowerCase().replace(/\s+/g, '-') : called, private: !!how?.private, readOnly: !!how?.readOnly, ...(how?.logs && { parentId: 'logs' }) };
}
const signOf = (p) => (p.type === 'role' ? '@' : p.type === 'text' ? '#' : '');

function useCreate() {
  const { gid, setMeta } = useContext(CreateCtx);
  return async ({ type, ...d }) => {
    const r = type === 'role'
      ? await api(`/admin/guilds/${gid}/roles`, { method: 'POST', body: { name: d.name } })
      : await api(`/admin/guilds/${gid}/channels`, { method: 'POST', body: { ...d, type } });
    setMeta(r.meta);
    return r.id;
  };
}

// The button beside one field.
export function CreateButton({ plan, meta, onDone }) {
  const { L } = useApp();
  return plan && (
    <Popover className="create-pop" label={L('Create')} button={<><Icon name="plus" size={15} /> {L('Create')}</>}>
      {(close) => <CreateForm plan={plan} meta={meta} onDone={(id) => { onDone(id); close(); }} />}
    </Popover>
  );
}

function CreateForm({ plan, meta, onDone }) {
  const { L } = useApp();
  const create = useCreate();
  const [d, setD] = useState({ ...plan, ...(plan.type === 'role' ? {} : { parentId: plan.parentId === 'logs' ? meta.logs ?? 'logs' : null }) });
  const [state, setState] = useState(null); // null, 'busy' or what went wrong
  const set = (k, v) => setD({ ...d, [k]: v });
  const go = async () => {
    if (!d.name.trim() || state === 'busy') return;
    setState('busy');
    try { onDone(await create(d)); } catch (e) { setState(e.data?.message ?? e.message); }
  };
  // Not a <form>: this one opens inside the form of the module.
  return (
    <div className="create-form" onKeyDown={(e) => { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); go(); } }}>
      <label>{plan.type === 'role' ? L('Name of the role') : plan.type === 'category' ? L('Name of the category') : L('Name of the channel')}
        <input className="input" type="text" autoFocus maxLength={100} value={d.name} onChange={(e) => set('name', e.target.value)} />
      </label>
      {plan.type !== 'role' && plan.type !== 'category' && (meta.categories?.length > 0 || plan.parentId) && (
        <label>{L('Category')}<select className="input" value={d.parentId ?? ''} onChange={(e) => set('parentId', e.target.value || null)}><option value="">{L('None')}</option>{plan.parentId === 'logs' && !meta.logs && <option value="logs">{L('Make a new LOGS category')}</option>}{meta.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      )}
      {plan.type !== 'role' && <label className="check"><input type="checkbox" checked={d.private} onChange={(e) => set('private', e.target.checked)} /> {L('Only the staff sees it')}</label>}
      {plan.type === 'text' && !d.private && <label className="check"><input type="checkbox" checked={d.readOnly} onChange={(e) => set('readOnly', e.target.checked)} /> {L('Members read, only the bot writes')}</label>}
      {plan.type === 'role' && <small className="muted">{L('It is created without any permission.')}</small>}
      {state && state !== 'busy' && <small className="bad" role="alert">{state}</small>}
      <button type="button" className="btn primary" disabled={state === 'busy' || !d.name.trim()} onClick={go}>{state === 'busy' ? '…' : L('Create')}</button>
    </div>
  );
}

// Everything a module still needs, in one click. The settings are filled, and saved by the admin like any change.
const empty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
const optional = (f) => /optional|empty/i.test(f.label?.en);
export function CreateEverything({ cfg, setCfg }) {
  const { L } = useApp();
  const { mod } = useContext(CreateCtx);
  const say = useSay();
  const create = useCreate();
  const [state, setState] = useState(null); // null, 'busy', 'ok' or what went wrong
  const todo = [];
  if (say && mod.name !== 'logging') {
    for (const f of mod.fields) {
      if (!f.key || !empty(cfg[f.key]) || optional(f)) continue;
      const steps = f.type === 'rewards' ? (f.create?.levels ?? []).map((level) => ({ type: 'role', name: say(f.create.name, { level }), level })) : [planOf(f, mod, say)].filter((p) => p?.name);
      if (steps.length) todo.push({ f, steps });
    }
  }
  if (!todo.length && !state) return null;
  const run = async () => {
    setState('busy');
    try {
      for (const { f, steps } of todo) {
        const made = [];
        for (const { level, ...plan } of steps) made.push({ level, id: await create(plan) });
        const value = f.type === 'rewards' ? made.map((x) => ({ level: x.level, roleId: x.id })) : /s$/.test(f.type) ? [made[0].id] : made[0].id;
        setCfg((c) => ({ ...c, [f.key]: value }));
      }
      setState('ok');
    } catch (e) { setState(e.data?.message ?? e.message); }
  };
  return (
    <div className="mod-note create-all">
      <div className="grow">
        <b>{L('Create what is missing')}</b>
        {todo.length > 0 && <p className="create-list">{todo.flatMap(({ f, steps }) => steps.map((p) => <span key={f.key + p.name} className="chip">{signOf(p)}{p.name}{p.private && <Icon name="lock" size={13} />}</span>))}</p>}
        {state === 'ok' && <p className="ok-text" role="status">✓ {L('Created. Save to use them.')}</p>}
        {state && !['ok', 'busy'].includes(state) && <p className="err" role="alert">{state}</p>}
      </div>
      {todo.length > 0 && <button type="button" className="btn primary" disabled={state === 'busy'} onClick={run}>{state === 'busy' ? L('Creating…') : L('Create everything')}</button>}
    </div>
  );
}
