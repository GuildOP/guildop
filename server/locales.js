import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Every language GuildOP speaks is one file in locales/, named after its code: "fr.json", "pt-BR.json". Adding a
// language is adding a file: nothing else in the code names one (see docs/translate.md). What is missing or empty in
// a file is shown in English.
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../locales');
const etag = (l) => `"${createHash('sha1').update(JSON.stringify([l.site, l.text])).digest('base64url').slice(0, 16)}"`;
const filled = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== ''));

function load() {
  const read = (f) => JSON.parse(readFileSync(resolve(DIR, f), 'utf8'));
  const english = read('en.json');
  const out = new Map();
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
    const raw = f === 'en.json' ? english : read(f);
    const code = f.slice(0, -5);
    const site = { ...english.site, ...filled(raw.site) };
    // Any sentence is looked up here, also "constructor": no inherited keys.
    const text = Object.assign(Object.create(null), filled(raw.text));
    const l = {
      code,
      name: raw.language.name,
      dir: raw.language.dir === 'rtl' ? 'rtl' : 'ltr',
      discord: raw.language.discord ?? [],
      site,
      text,
      commands: filled(raw.commands),
      content: { ...english.content, ...filled(raw.content) },
    };
    out.set(code, { ...l, etag: etag(l) });
  }
  return out;
}

export const languages = load();
export const LOCALES = [...languages.keys()];

// Installed modules bring their own words: { de: { 'Open': 'Öffnen' }, … } from the locales.json in their folder.
// GuildOP's own words win, and a language it does not speak is left out.
const own = new Map([...languages].map(([code, l]) => [code, l.text]));
const put = (l, text) => { l.text = Object.assign(Object.create(null), text); l.etag = etag(l); };
export function learnWords(words) {
  for (const [code, text] of Object.entries(words)) {
    const l = languages.get(code);
    if (l) put(l, { ...filled(text), ...l.text });
  }
}
export function forgetWords() {
  for (const [code, l] of languages) put(l, own.get(code));
}
