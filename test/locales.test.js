// The language files: complete, safe to show, and accepted by Discord.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { codes, read } from '../scripts/locales.mjs';
import { forgetWords, languages, learnWords } from '../server/locales.js';

const ROOT = resolve(import.meta.dirname, '..');
const DISCORD = ['id', 'da', 'de', 'en-GB', 'en-US', 'es-ES', 'es-419', 'fr', 'hr', 'it', 'lt', 'hu', 'nl', 'no', 'pl', 'pt-BR', 'ro', 'fi', 'sv-SE', 'vi', 'tr', 'cs', 'el', 'bg', 'ru', 'uk', 'hi', 'th', 'zh-CN', 'ja', 'zh-TW', 'ko'];
const en = read('en');
const others = codes().filter((c) => c !== 'en');
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(' ');

test('every sentence of the code is in the files', () => {
  execFileSync(process.execPath, [resolve(ROOT, 'scripts/locales.mjs'), 'check'], { stdio: 'pipe' });
});

test('languages are named, and their Discord codes exist and are used once', () => {
  const seen = new Set();
  for (const c of ['en', ...others]) {
    const { name, discord } = read(c).language;
    assert.ok(name, c);
    assert.ok(Intl.getCanonicalLocales(c)[0] === c, `${c} is not the usual way to write this code`);
    for (const d of discord) { assert.ok(DISCORD.includes(d), `${c}: ${d} is not a language of Discord`); assert.ok(!seen.has(d), `${d} is in two files`); seen.add(d); }
  }
});

test('a module brings its own words, and they leave with it', () => {
  const de = languages.get('de');
  const before = de.etag;
  learnWords({ de: { 'Only a module says this': 'Nur ein Modul', Save: 'Falsch' }, xx: { Save: 'x' } });
  assert.equal(de.text['Only a module says this'], 'Nur ein Modul');
  assert.equal(de.text.Save, read('de').text.Save, "GuildOP's own words win");
  assert.notEqual(de.etag, before, 'browsers must fetch the words again');
  forgetWords();
  assert.equal(de.text['Only a module says this'], undefined);
  assert.equal(de.etag, before);
});

const GUIDES = resolve(ROOT, 'docs/site');
const guides = readdirSync(GUIDES).filter((f) => /^\d+-[a-z-]+\.md$/.test(f));
// What a translation must not change: links, code and the shape of the page.
const frame = (f) => {
  const s = readFileSync(resolve(GUIDES, f), 'utf8').replaceAll('\r\n', '\n').replace(/```[^]*?```/g, '(code)');
  return { links: [...s.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1]).sort(), code: (s.match(/\(code\)/g) ?? []).length, titles: (s.match(/^#+ /gm) ?? []).length, rows: (s.match(/^\|/gm) ?? []).length };
};
for (const c of others) {
  test(`${c}: every guide, with the same links, code, titles and tables`, () => {
    for (const f of guides) assert.deepEqual(frame(f.replace('.md', `.${c}.md`)), frame(f), `${f} in ${c}`);
  });

  test(`${c}: same variables as English`, () => {
    const l = read(c);
    const bad = [];
    for (const part of ['site', 'text']) for (const [k, v] of Object.entries(l[part])) if (v && holes(v) !== holes(en[part][k])) bad.push(`${k} -> ${v}`);
    // "## Title" and the like only work at the start of a line.
    for (const [k, v] of Object.entries(l.text)) if (v && (k.match(/^#+ |^-# /gm) ?? []).length !== (v.match(/^#+ |^-# /gm) ?? []).length) bad.push(`markdown: ${k}`);
    assert.deepEqual(bad, []);
  });

  test(`${c}: command names Discord accepts`, () => {
    const l = read(c);
    const slash = Object.entries(l.commands).filter(([k]) => /^[a-z]+$/.test(k));
    const names = slash.map(([k, v]) => v || k);
    for (const n of names) assert.ok(/^[-_'\p{L}\p{N}]{1,32}$/u.test(n) && n === n.toLowerCase(), `/${n}`);
    assert.equal(new Set(names).size, names.length, 'two commands have the same name');
  });

  test(`${c}: ready-made texts fit`, () => {
    const { content } = read(c);
    const short = (list, max) => { for (const s of list ?? []) assert.ok(s.length <= max, `${s.length} > ${max}: ${s}`); };
    short(content.tagline, 120);
    short(content.description, 300);
    short(content.pages?.map((p) => p.title), 100);
    short(content.posts?.map((p) => p.title), 140);
    short(content.posts?.map((p) => p.excerpt), 300);
    for (const k of Object.keys(content)) assert.ok(k in en.content, `content.${k} is not used`);
  });
}
