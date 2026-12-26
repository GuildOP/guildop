import { useEffect, useState } from 'react';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Icon } from './icons.jsx';
import { Popover } from './ui.jsx';

// Ready-made texts beside a field, in the language the text will be read in. A click fills the field.
// items: ['text', …] or [{ title, text, value }, …]; value is what onPick gets, the text when there is none.
export function Suggestions({ items, filled, onPick }) {
  const { L } = useApp();
  if (!items?.length) return null;
  return (
    <Popover className="suggest-pop" label={L('Text suggestions')} button={<><Icon name="bulb" size={15} /> {L('Text suggestions')}</>}>
      {(close) => items.map((x) => {
        const it = typeof x === 'string' ? { text: x } : x;
        const pick = () => { if (filled && !confirm(L('Replace what is written?'))) return; onPick(it.value ?? it.text); close(); };
        return <button type="button" key={it.title ?? it.text} className="suggest" onClick={pick}>{it.title && <b>{it.title}</b>}<span>{it.text}</span></button>;
      })}
    </Popover>
  );
}

// The ready-made pages, news and home texts of one language.
const contents = new Map();
export function useContent(code) {
  const [data, setData] = useState({});
  useEffect(() => {
    let old = false;
    if (!contents.has(code)) contents.set(code, api(`/locales/${code}/content`).catch(() => ({})));
    contents.get(code).then((d) => { if (!old) setData(d); });
    return () => { old = true; };
  }, [code]);
  return data;
}
