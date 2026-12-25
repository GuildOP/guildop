import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useApp } from './app.jsx';
import { EMOJIS } from './emojis.js';

// The settings form of a module. Every module describes its fields the same way, so what is better here is better
// everywhere. Limits (min, max, maxLength) are read from the module's schema by the server.

const useL = () => { const { locale } = useApp(); return (o) => (typeof o === 'string' ? o : o?.[locale] ?? o?.en ?? ''); };
const newId = () => (Math.random().toString(36) + '000000').slice(2, 8);

// Older modules only know "text" and "number": the name of a field says enough to give it the right control.
const kindOf = (f) => (f.type === 'text' && /emoji$/i.test(f.key) ? 'emoji' : f.type === 'text' && /^(image|banner|logo|cover|avatar|\w+Image|\w+Avatar)$/.test(f.key) ? 'image' : f.type === 'number' && unitOf(f) ? 'duration' : f.type);
const unitOf = (f) => f.unit ?? { Seconds: 's', Minutes: 'm', Hours: 'h', Days: 'd' }[/(Seconds|Minutes|Hours|Days)$/.exec(f.key)?.[1]];

// ---- Mistakes, in words ---------------------------------------------------------
// "types.0.label" + the reason of the server -> { where: 'Ticket types › Bug › Name', why, path }.
export function explain(issue, fields, cfg, L) {
  const path = issue.path.split('.');
  const where = [];
  let list = fields, value = cfg;
  for (let n = 0; n < path.length; n++) {
    const f = list?.find((x) => x.key === path[n]);
    if (!f) break;
    where.push(L(f.label));
    value = value?.[path[n]];
    if (f.type !== 'list' || path[n + 1] === undefined) break;
    const item = value?.[path[++n]];
    where.push(item?.[f.itemLabel] || `#${Number(path[n]) + 1}`);
    list = f.fields; value = item;
  }
  const text = issue.origin === 'string', many = issue.origin === 'array';
  const why = issue.code === 'too_small' ? (text || many ? (issue.min <= 1 ? L({ en: 'must not be empty', fr: 'ne doit pas être vide' }) : L({ en: `needs at least ${issue.min}`, fr: `il en faut au moins ${issue.min}` })) : L({ en: `must be ${issue.min} or more`, fr: `doit être ${issue.min} ou plus` }))
    : issue.code === 'too_big' ? (text ? L({ en: `is too long (${issue.max} characters at most)`, fr: `est trop long (${issue.max} caractères au maximum)` }) : many ? L({ en: `has too many (${issue.max} at most)`, fr: `en a trop (${issue.max} au maximum)` }) : L({ en: `must be ${issue.max} or less`, fr: `doit être ${issue.max} ou moins` }))
      : /\\d\{17,20\}/.test(issue.message) ? L({ en: 'pick one in the list', fr: 'choisis-en un dans la liste' })
        : /https/.test(issue.message) ? L({ en: 'must be a link that starts with https://', fr: 'doit être un lien qui commence par https://' })
          : issue.code === 'invalid_type' ? L({ en: 'is missing or not valid', fr: 'est manquant ou non valide' }) : issue.message;
  return { where: where.filter(Boolean).join(' › ') || issue.path, why, path: issue.path };
}

// ---- Small controls -------------------------------------------------------------
function Popover({ label, button, children, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc, true); };
  }, [open]);
  return (
    <span className={`pop ${className}`} ref={ref}>
      <button type="button" className="btn ghost pop-btn" aria-expanded={open} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(!open)}>{button}</button>
      {open && <div className="pop-in" role="dialog" aria-label={label}>{children(() => setOpen(false))}</div>}
    </span>
  );
}

const Glyph = ({ value, meta }) => {
  const own = /^<a?:\w+:(\d+)>$/.exec(value ?? '');
  return own ? <img className="dp-emoji" src={meta.emojis?.find((e) => e.id === own[1])?.url ?? `https://cdn.discordapp.com/emojis/${own[1]}.webp?size=48`} alt="" /> : <span>{value || '🙂'}</span>;
};

export function EmojiInput({ id, value, onChange, meta, maxLength, described }) {
  const L = useL();
  const [q, setQ] = useState('');
  const find = q.trim().toLowerCase();
  const own = (meta.emojis ?? []).filter((e) => !find || e.name.toLowerCase().includes(find));
  const groups = EMOJIS.map((g) => ({ ...g, items: g.items.filter((e) => !find || e.words.includes(find)) })).filter((g) => g.items.length);
  return (
    <div className="row emoji-in">
      <Popover label={L({ en: 'Choose an emoji', fr: 'Choisir un émoji' })} button={<Glyph value={value} meta={meta} />} className="emoji-pop">
        {(close) => {
          const take = (v) => { onChange(v); setQ(''); close(); };
          return (
            <>
              <input className="input" type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={L({ en: 'Search: fire, trophy…', fr: 'Chercher : feu, trophée…' })} aria-label={L({ en: 'Search emojis', fr: 'Chercher un émoji' })} />
              <div className="emoji-list">
                {own.length > 0 && <><h5>{L({ en: 'Your server', fr: 'Ton serveur' })}</h5><div>{own.map((e) => <button type="button" key={e.id} title={e.name} aria-label={e.name} onClick={() => take(e.text)}><img src={e.url} alt="" loading="lazy" /></button>)}</div></>}
                {groups.map((g) => <div key={g.label.en} className="emoji-group"><h5>{L(g.label)}</h5><div>{g.items.map((e) => <button type="button" key={e.char + e.words} title={e.words} aria-label={e.words} onClick={() => take(e.char)}>{e.char}</button>)}</div></div>)}
                {!own.length && !groups.length && <p className="muted">{L({ en: 'Nothing found. You can also paste an emoji in the field.', fr: 'Rien trouvé. Tu peux aussi coller un émoji dans le champ.' })}</p>}
              </div>
            </>
          );
        }}
      </Popover>
      <input id={id} aria-describedby={described} className="input grow" value={value ?? ''} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      {value && <button type="button" className="icon" aria-label={L({ en: 'Remove the emoji', fr: "Retirer l'émoji" })} onClick={() => onChange('')}>✕</button>}
    </div>
  );
}

const SIZE = { s: 1, m: 60, h: 3600, d: 86400 };
const UNIT = { s: { en: 'seconds', fr: 'secondes' }, m: { en: 'minutes', fr: 'minutes' }, h: { en: 'hours', fr: 'heures' }, d: { en: 'days', fr: 'jours' } };
// A length of time, stored in the unit the module wants and shown in the largest one that stays a whole number.
export function DurationInput({ id, f, value, onChange, described }) {
  const L = useL();
  const base = unitOf(f);
  const units = Object.keys(SIZE).filter((u) => SIZE[u] >= SIZE[base] && (f.max === undefined || SIZE[u] / SIZE[base] <= f.max));
  const best = [...units].reverse().find((u) => value && value % (SIZE[u] / SIZE[base]) === 0) ?? base;
  const [unit, setUnit] = useState(best);
  const k = SIZE[unit] / SIZE[base];
  const set = (n, u) => onChange(Math.round(n * (SIZE[u] / SIZE[base])));
  return (
    <div className="row duration-in">
      <input id={id} aria-describedby={described} className="input narrow-input" type="number" step="any" min={f.min === undefined ? undefined : Math.ceil(f.min / k)} max={f.max === undefined ? undefined : Math.floor(f.max / k)} value={value === '' ? '' : value / k} onChange={(e) => (e.target.value === '' ? onChange('') : set(Number(e.target.value), unit))} />
      <select className="input" aria-label={L({ en: 'Unit', fr: 'Unité' })} value={unit} onChange={(e) => { setUnit(e.target.value); if (value !== '') set(value / k, e.target.value); }}>{units.map((u) => <option key={u} value={u}>{L(UNIT[u])}</option>)}</select>
    </div>
  );
}

const SWATCHES = ['#5865f2', '#23a559', '#f0b232', '#f97316', '#f23f43', '#eb459e', '#8b5cf6', '#0ea5e9', '#1e1f22', '#ffffff'];
export function ColorInput({ id, value, onChange, described }) {
  const L = useL();
  return (
    <div className="row color-in">
      <input className="color-input" type="color" aria-label={L({ en: 'Pick a color', fr: 'Choisir une couleur' })} value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#5865f2'} onChange={(e) => onChange(e.target.value)} />
      <input id={id} aria-describedby={described} className="input narrow-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={7} />
      <span className="swatches">{SWATCHES.map((c) => <button type="button" key={c} style={{ background: c }} aria-label={c} aria-pressed={value === c} onClick={() => onChange(c)} />)}</span>
    </div>
  );
}

function ImageInput({ id, value, onChange, maxLength, described }) {
  const L = useL();
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [value]);
  const ok = /^https:\/\/\S+$/.test(value ?? '');
  return (
    <>
      <div className="row"><input id={id} aria-describedby={described} className="input grow" type="url" placeholder="https://…" maxLength={maxLength} value={value ?? ''} onChange={(e) => onChange(e.target.value.trim())} />{ok && !broken && <img className="image-in" src={value} alt="" onError={() => setBroken(true)} />}</div>
      {value && (!ok || broken) && <small className="bad">{ok ? L({ en: 'This link does not show an image.', fr: "Ce lien ne montre pas d'image." }) : L({ en: 'The link must start with https://', fr: 'Le lien doit commencer par https://' })}</small>}
    </>
  );
}

// A text with its {variables} as buttons that insert them, and a counter near the limit.
function TextInput({ id, f, value, onChange, described, long }) {
  const L = useL();
  const ref = useRef(null);
  const vars = useMemo(() => [...new Set(Object.values(f.help ?? {}).join(' ').match(/\{\w+\}/g) ?? [])], [f]);
  const put = (v) => {
    const el = ref.current;
    const at = el.selectionStart ?? value.length, end = el.selectionEnd ?? at;
    onChange(value.slice(0, at) + v + value.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at + v.length, at + v.length); });
  };
  const Tag = long ? 'textarea' : 'input';
  const left = f.maxLength ? f.maxLength - (value?.length ?? 0) : null;
  return (
    <>
      <Tag ref={ref} id={id} aria-describedby={described} className="input" {...(long ? { rows: Math.min(10, Math.max(3, String(value ?? '').split('\n').length + 1)) } : {})} maxLength={f.maxLength} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      {(vars.length > 0 || f.suggest || (left !== null && left < 40)) && (
        <span className="under">
          {vars.map((v) => <button type="button" key={v} className="var" title={L({ en: 'Insert', fr: 'Insérer' })} onClick={() => put(v)}>{v}</button>)}
          {f.suggest?.map((v) => <button type="button" key={v} className="var" aria-pressed={value === v} onClick={() => onChange(v)}>{v}</button>)}
          {left !== null && left < 40 && <small className={left <= 0 ? 'bad' : ''}>{left}</small>}
        </span>
      )}
    </>
  );
}

function PickMany({ id, ids, onChange, options, name, empty, max, described }) {
  const L = useL();
  return (
    <>
      {ids.length > 0 && <div className="chips">{ids.map((x) => <span key={x} className="chip">{name(x)}<button type="button" aria-label={`${L({ en: 'Remove', fr: 'Retirer' })} ${name(x)}`} onClick={() => onChange(ids.filter((y) => y !== x))}>✕</button></span>)}</div>}
      {(max === undefined || ids.length < max) && <select id={id} aria-describedby={described} className="input" value="" onChange={(e) => e.target.value && !ids.includes(e.target.value) && onChange([...ids, e.target.value])}><option value="">{empty}</option>{options.filter((o) => !ids.includes(o.id)).map((o) => <option key={o.id} value={o.id} disabled={o.off}>{o.text}</option>)}</select>}
    </>
  );
}

// ---- One field ------------------------------------------------------------------
export function Field({ f, value, onChange, meta, errors = [], path = f.key }) {
  const { t } = useApp();
  const L = useL();
  const id = useId();
  const kind = kindOf(f);
  if (kind === 'list') return <ListField f={f} value={value ?? []} onChange={onChange} meta={meta} errors={errors} path={path} />;
  const error = errors.find((e) => e.path === path || e.path.startsWith(`${path}.`));
  const help = f.help && L(f.help);
  const described = [help && `${id}h`, error && `${id}e`].filter(Boolean).join(' ') || undefined;
  const common = { id, 'aria-describedby': described, 'aria-invalid': error ? true : undefined, className: 'input' };
  const one = (list, sign, empty) => <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{empty}</option>{list?.map((c) => <option key={c.id} value={c.id}>{sign}{c.name}</option>)}</select>;
  const many = (list, sign, empty, off) => <PickMany id={id} described={described} ids={value ?? []} max={f.max} onChange={onChange} empty={empty} name={(x) => sign + (list?.find((c) => c.id === x)?.name ?? x)} options={(list ?? []).map((c) => ({ id: c.id, text: `${sign}${c.name}${off?.(c) ? ' 🔒' : ''}`, off: off?.(c) }))} />;
  let input;
  switch (kind) {
    case 'bool': return (
      <div className="field"><label className="check"><input type="checkbox" checked={!!value} aria-describedby={described} onChange={(e) => onChange(e.target.checked)} /> {L(f.label)}</label>{help && <small id={`${id}h`} className="field-help indent">{help}</small>}</div>
    );
    case 'select': input = <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value}>{L(o.label)}</option>)}</select>; break;
    case 'color': input = <ColorInput id={id} described={described} value={value} onChange={onChange} />; break;
    case 'emoji': input = <EmojiInput id={id} described={described} value={value} onChange={onChange} meta={meta} maxLength={f.maxLength} />; break;
    case 'image': input = <ImageInput id={id} described={described} value={value} onChange={onChange} maxLength={f.maxLength} />; break;
    case 'duration': input = <DurationInput id={id} described={described} f={f} value={value} onChange={onChange} />; break;
    case 'number': input = <div className="row"><input {...common} className="input narrow-input" type="number" min={f.min} max={f.max} step={f.step} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />{f.min !== undefined && f.max !== undefined && <small className="muted">{f.min} – {f.max}</small>}</div>; break;
    case 'secret': input = <input {...common} type="password" autoComplete="new-password" value={value ?? ''} onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value)} />; break;
    case 'channel': input = one(meta.channels, '#', t('pickChannel')); break;
    case 'voice': input = one(meta.voice, '🔊 ', t('pickChannel')); break;
    case 'category': input = one(meta.categories, '', t('pickChannel')); break;
    case 'role': input = one(meta.roles, '', t('pickRole')); break;
    case 'channels': input = many(meta.channels, '#', t('pickChannel')); break;
    case 'voices': input = many(meta.voice, '🔊 ', t('pickChannel')); break;
    case 'roles': input = many(meta.roles, '', t('pickRole'), (r) => !r.assignable); break;
    case 'rewards': input = (
      <>
        {value.map((r, i) => (
          <div className="row" key={i}>
            <input className="input narrow-input" type="number" min={1} aria-label={L({ en: 'Number', fr: 'Nombre' })} value={r.level} onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, level: Number(e.target.value) } : x)))} />
            <select className="input grow" aria-label={L({ en: 'Role', fr: 'Rôle' })} value={r.roleId} onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, roleId: e.target.value } : x)))}>{meta.roles.map((ro) => <option key={ro.id} value={ro.id}>{ro.name}</option>)}</select>
            <button type="button" className="icon" aria-label={L({ en: 'Remove', fr: 'Retirer' })} onClick={() => onChange(value.filter((_, n) => n !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn ghost" disabled={!meta.roles.length} onClick={() => onChange([...value, { level: (value.at(-1)?.level ?? 0) + 5, roleId: meta.roles[0].id }])}>{t('addReward')}</button>
      </>
    ); break;
    default: input = <TextInput id={id} f={f} value={value ?? ''} onChange={onChange} described={described} long={kind === 'textarea'} />;
  }
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{L(f.label)}</label>
      {help && <small id={`${id}h`} className="field-help">{help}</small>}
      {input}
      {error && <small id={`${id}e`} className="bad" role="alert">{error.why}</small>}
    </div>
  );
}

// ---- A list of things (ticket types, role buttons...) ---------------------------
// Each one folds open, moves with the mouse or the arrows, and can be copied.
function ListField({ f, value, onChange, meta, errors, path }) {
  const L = useL();
  const [openAt, setOpenAt] = useState(null);
  const [drag, setDrag] = useState(null);
  const full = value.length >= (f.max ?? 10);
  const label = L(f.label), help = L(f.help);
  // Some lists are keyed by a role: a copy keeps it, the id is only made up for generated keys.
  const generated = !(f.fields.some((x) => x.key === f.idKey));
  const add = (item) => { onChange([...value, { ...structuredClone(item), ...(generated ? { [f.idKey]: newId() } : {}) }]); setOpenAt(value.length); };
  const move = (from, to) => { if (to < 0 || to >= value.length || from === to) return; const next = [...value]; next.splice(to, 0, ...next.splice(from, 1)); onChange(next); setOpenAt(openAt === from ? to : null); };
  const patch = (n, key, v) => onChange(value.map((x, k) => (k === n ? { ...x, [key]: v } : x)));
  const nameOf = (item) => item[f.itemLabel] || meta.roles.find((r) => r.id === item[f.idKey])?.name || '…';
  return (
    <div className="mt-list" role="group" aria-label={label || L(f.addLabel)}>
      {label && <span className="mt-list-title">{label} {value.length > 0 && <small className="muted">{value.length}{f.max ? ` / ${f.max}` : ''}</small>}</span>}
      {help && <small className="field-help">{help}</small>}
      {value.map((item, n) => {
        const bad = errors.some((e) => e.path.startsWith(`${path}.${n}.`));
        return (
          <div key={generated ? item[f.idKey] ?? n : n} className={`mt-item${openAt === n ? ' open' : ''}${drag === n ? ' dragging' : ''}${bad ? ' has-error' : ''}`}
            onDragOver={(e) => { if (drag !== null) e.preventDefault(); }} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (drag !== null) move(drag, n); setDrag(null); }}>
            <div className="mt-item-head">
              <span className="grip" draggable aria-hidden="true" title={L({ en: 'Drag to move', fr: 'Glisser pour déplacer' })} onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(n)); setDrag(n); }} onDragEnd={() => setDrag(null)}>⠿</span>
              <button type="button" className="mt-item-name" aria-expanded={openAt === n} onClick={() => setOpenAt(openAt === n ? null : n)}>{item.emoji && <Glyph value={item.emoji} meta={meta} />} {nameOf(item)}{bad && ' ⚠️'}</button>
              <button type="button" className="icon" disabled={n === 0} aria-label={`${L({ en: 'Move up', fr: 'Monter' })} ${nameOf(item)}`} onClick={() => move(n, n - 1)}>↑</button>
              <button type="button" className="icon" disabled={n === value.length - 1} aria-label={`${L({ en: 'Move down', fr: 'Descendre' })} ${nameOf(item)}`} onClick={() => move(n, n + 1)}>↓</button>
              {generated && <button type="button" className="icon" disabled={full} title={L({ en: 'Copy', fr: 'Copier' })} aria-label={`${L({ en: 'Copy', fr: 'Copier' })} ${nameOf(item)}`} onClick={() => add(item)}>⧉</button>}
              <button type="button" className="icon" title={L({ en: 'Remove', fr: 'Retirer' })} aria-label={`${L({ en: 'Remove', fr: 'Retirer' })} ${nameOf(item)}`} onClick={() => { onChange(value.filter((_, k) => k !== n)); setOpenAt(null); }}>✕</button>
            </div>
            {openAt === n && <div className="mt-item-body">{f.fields.map((sub) => <Field key={sub.key} f={sub} value={item[sub.key]} meta={meta} errors={errors} path={`${path}.${n}.${sub.key}`} onChange={(v) => patch(n, sub.key, v)} />)}</div>}
          </div>
        );
      })}
      <button type="button" className="btn ghost" disabled={full} onClick={() => add(f.blank)}>+ {L(f.addLabel ?? { en: 'Add', fr: 'Ajouter' })}</button>
    </div>
  );
}
