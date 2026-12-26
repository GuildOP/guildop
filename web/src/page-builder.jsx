import { useRef, useState } from 'react';
import { sayAll, useApp, useSay } from './app.jsx';
import { Blocks, goodUrl, parseBlocks, writeBlocks } from './blocks.jsx';
import { Icon } from './icons.jsx';
import { Field } from './module-form.jsx';
import { KITS } from './page-kits.js';
import { useContent } from './suggest.jsx';

const TITLE = { key: 'title', type: 'text', label: { en: 'Title' }, maxLength: 120 };
const TEXT = { key: 'text', type: 'textarea', label: { en: 'Text' }, maxLength: 1000 };
const IMAGE = { key: 'image', type: 'image', label: { en: 'Picture' }, maxLength: 500 };
const LABEL = { key: 'label', type: 'text', label: { en: 'Text of the button' }, maxLength: 60 };
const URL = { key: 'url', type: 'text', label: { en: 'Link of the button' }, help: { en: 'https://… or a page of this site, like /p/rules' }, maxLength: 500 };
const items = (itemLabel, fields, max = 24) => ({ key: 'items', type: 'list', label: '', idKey: 'k', itemLabel, max, fields, blank: Object.fromEntries(fields.map((f) => [f.key, ''])) });

export const BLOCKS = {
  text: { icon: 'page', name: { en: 'Text' }, fields: [{ ...TEXT, maxLength: undefined, help: { en: 'Markdown works: **bold**, # title, - list, [link](https://…)' } }] },
  banner: { icon: 'palette', name: { en: 'Banner' }, fields: [TITLE, TEXT, IMAGE, LABEL, URL] },
  cards: { icon: 'store', name: { en: 'Cards and products' }, fields: [items('title', [TITLE, { key: 'price', type: 'text', label: { en: 'Price' }, maxLength: 30 }, TEXT, IMAGE, LABEL, URL])] },
  buttons: { icon: 'plus', name: { en: 'Buttons' }, fields: [items('label', [LABEL, URL]), { key: 'wide', type: 'bool', label: { en: 'One under the other, full width' } }] },
  pictures: { icon: 'half', name: { en: 'Pictures' }, fields: [items('alt', [IMAGE, { key: 'alt', type: 'text', label: { en: 'What the picture shows' }, help: { en: 'Read aloud to people who cannot see it.' }, maxLength: 200 }])] },
  faq: { icon: 'bulb', name: { en: 'Questions and answers' }, fields: [items('q', [{ key: 'q', type: 'text', label: { en: 'Question' }, maxLength: 200 }, { key: 'a', type: 'textarea', label: { en: 'Answer' }, maxLength: 3000 }], 40)] },
  video: { icon: 'feed', name: { en: 'Video' }, fields: [TITLE, { ...URL, label: { en: 'Link of the video' }, help: undefined }, IMAGE] },
  notice: { icon: 'shield', name: { en: 'Highlighted note' }, fields: [{ key: 'tone', type: 'select', label: { en: 'Color' }, options: [{ value: 'info', label: { en: 'Blue' } }, { value: 'good', label: { en: 'Green' } }, { value: 'warning', label: { en: 'Yellow' } }] }, TEXT] },
  discord: { icon: 'message', name: { en: 'Discord invite' }, fields: [TITLE, TEXT] },
};
const META = { roles: [] };
let serial = 0;
const key = () => `b${++serial}`;
const blank = (type) => Object.fromEntries(BLOCKS[type].fields.map((f) => [f.key, f.type === 'list' ? [] : f.type === 'bool' ? false : f.type === 'select' ? f.options[0].value : '']));

// Edits the text of a page as a list of blocks. value and onChange are that text. onKit gets { title, body }.
export function PageBuilder({ value, onChange, onKit, lang }) {
  const { L } = useApp();
  const say = useSay(lang);
  const ready = useContent(lang);
  const [blocks, setBlocks] = useState(() => parseBlocks(value).map((b) => ({ ...b, id: key() })));
  const [open, setOpen] = useState(null);
  const [view, setView] = useState('blocks'); // blocks, preview, or the text itself
  const [drag, setDrag] = useState(null);
  const written = useRef(value);
  // The text changed from outside (a kit, "copy the usual text"): read it again.
  if (written.current !== value) { written.current = value; setBlocks(parseBlocks(value).map((b) => ({ ...b, id: key() }))); }
  const save = (next) => { setBlocks(next); written.current = writeBlocks(next.map(({ id, ...b }) => b)); onChange(written.current); };
  const add = (type) => { const id = key(); save([...blocks, { type, ...blank(type), id }]); setOpen(id); };
  const move = (from, to) => { if (to < 0 || to >= blocks.length || from === to) return; const next = [...blocks]; next.splice(to, 0, ...next.splice(from, 1)); save(next); };
  const kits = [...(say ? KITS.map((k) => { const { name, title, blocks: list } = sayAll(say, k); return { name: L(k.name), title, body: writeBlocks(list) }; }) : []), ...(ready.pages ?? []).map((p) => ({ name: p.title, ...p }))];
  const useKit = (k) => { if (blocks.length && !confirm(L('Replace what is written?'))) return; onKit({ title: k.title, body: k.body }); setView('blocks'); };
  const nameOf = (b) => b.title || b.text?.split('\n')[0].replace(/^[#\s*-]+/, '') || b.items?.map((x) => x.title || x.label || x.q || x.alt).filter(Boolean).join(', ') || '';
  const missing = (b) => (b.label && !goodUrl(b.url)) || (b.type === 'video' && !goodUrl(b.url)) || b.items?.some((x) => x.label && !goodUrl(x.url));
  const tab = (id, text) => <button type="button" className={view === id ? 'on' : ''} aria-pressed={view === id} onClick={() => setView(id)}>{text}</button>;
  const kitList = <div className="pb-kits">{kits.map((k) => <button type="button" key={k.name} className="suggest" onClick={() => useKit(k)}><b>{k.name}</b><span>{k.title}</span></button>)}</div>;
  return (
    <div className="pb">
      <div className="mt-tabs">{tab('blocks', L('Blocks'))}{tab('preview', L('Preview'))}{tab('text', 'Markdown')}{blocks.length > 0 && tab('kits', L('Kits'))}</div>
      {view === 'text' && <textarea className="input mono" rows={18} aria-label="Markdown" lang={lang} value={value} onChange={(e) => onChange(e.target.value)} />}
      {view === 'preview' && <div className="card pad pb-preview">{blocks.length ? <Blocks blocks={blocks} draft /> : <p className="muted">{L('Nothing here yet.')}</p>}</div>}
      {(view === 'kits' || (view === 'blocks' && !blocks.length)) && <><p className="muted">{L('Start from a kit, then change everything you want. Or add blocks one by one.')}</p>{kitList}</>}
      {view === 'blocks' && <>
        {blocks.map((b, n) => {
          const def = BLOCKS[b.type], name = L(def.name), on = open === b.id;
          return (
            <div key={b.id} className={`mt-item${on ? ' open' : ''}${drag === n ? ' dragging' : ''}`} onDragOver={(e) => { if (drag !== null) e.preventDefault(); }} onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, n); setDrag(null); }}>
              <div className="pb-head" draggable onDragStart={() => setDrag(n)} onDragEnd={() => setDrag(null)}>
                <button type="button" className="pb-name" aria-expanded={on} onClick={() => setOpen(on ? null : b.id)}><Icon name={def.icon} /><b>{name}</b><span>{nameOf(b)}</span></button>
                {missing(b) && <span className="pb-missing">{L('Link missing')}</span>}
                <button type="button" className="icon" disabled={!n} aria-label={`${L('Move up')} ${name}`} onClick={() => move(n, n - 1)}>↑</button>
                <button type="button" className="icon" disabled={n === blocks.length - 1} aria-label={`${L('Move down')} ${name}`} onClick={() => move(n, n + 1)}>↓</button>
                <button type="button" className="icon" title={L('Copy')} aria-label={`${L('Copy')} ${name}`} onClick={() => save([...blocks.slice(0, n + 1), { ...structuredClone(b), id: key() }, ...blocks.slice(n + 1)])}>⧉</button>
                <button type="button" className="icon" title={L('Remove')} aria-label={`${L('Remove')} ${name}`} onClick={() => save(blocks.filter((x) => x !== b))}>✕</button>
              </div>
              {on && <div className="mt-item-body">{def.fields.map((f) => <Field key={f.key} f={f} value={b[f.key]} meta={META} onChange={(v) => save(blocks.map((x) => (x === b ? { ...b, [f.key]: v } : x)))} />)}</div>}
            </div>
          );
        })}
        <div className="pb-add" role="group" aria-label={L('Add a block')}><b>{L('Add a block')}</b>{Object.entries(BLOCKS).map(([type, def]) => <button type="button" key={type} className="btn ghost" onClick={() => add(type)}><Icon name={def.icon} size={15} /> {L(def.name)}</button>)}</div>
      </>}
    </div>
  );
}
