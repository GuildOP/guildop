// Keeps the files of locales/ in step with the code, and starts new languages.
//
//   npm run locales                      every sentence of the code is in every file, and how much is translated
//   npm run locales -- add sv Svenska    a new file, ready to fill (code, name in that language)
//   npm run locales -- check             changes nothing, fails when a file is out of step (used by the tests)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAst } from 'rolldown/parseAst';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = resolve(ROOT, 'locales');

// ---- What the code says -----------------------------------------------------------
// Sentences: tr('…'), L('…'), { en: '…' }, and the descriptions of slash commands. Keys: t('…').
export function collect() {
  const text = new Set(), site = new Set(), names = new Set();
  const isText = (n) => n?.type === 'Literal' && typeof n.value === 'string';
  const add = (n, into) => { if (isText(n)) { if (n.value.trim()) into.add(n.value); } else if (n?.type === 'ConditionalExpression') { add(n.consequent, into); add(n.alternate, into); } else if (n?.type === 'TemplateLiteral' && !n.expressions.length) into.add(n.quasis[0].value.cooked); };
  const visit = (n) => {
    if (Array.isArray(n)) return n.forEach(visit);
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'CallExpression') {
      const called = n.callee.name ?? n.callee.property?.name;
      if (['tr', 'L', 'say'].includes(called)) add(n.arguments[0], text);
      if (called === 't') add(n.arguments[0], site);
      if (called === 'text' && n.arguments.length === 2) add(n.arguments[1], text); // text(max, 'default message')
      if (called === 'setDescription') add(n.arguments[0], text);
      if (called === 'slash') { add(n.arguments[0], names); add(n.arguments[1], text); }
      if (called === 'setName' && /ContextMenuCommandBuilder|SlashCommandBuilder/.test(JSON.stringify(n.callee.object))) add(n.arguments[0], names);
    }
    if (n.type === 'ObjectExpression') {
      const prop = (k) => n.properties.find((p) => (p.key?.name ?? p.key?.value) === k)?.value;
      if (prop('en')) add(prop('en'), text);
      if (prop('value') && prop('name') && !prop('inline')) add(prop('name'), text); // a choice of a slash command
    }
    for (const [k, v] of Object.entries(n)) if (k !== 'type' && v && typeof v === 'object') visit(v);
  };
  for (const dir of ['server', 'web/src']) {
    for (const f of readdirSync(resolve(ROOT, dir), { recursive: true }).filter((x) => /\.jsx?$/.test(x)).sort()) visit(parseAst(readFileSync(resolve(ROOT, dir, f), 'utf8'), { lang: 'jsx' }).body);
  }
  return { text, site, names };
}

export const read = (code) => JSON.parse(readFileSync(resolve(DIR, `${code}.json`), 'utf8'));
export const codes = () => readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort((a, b) => (b === 'en') - (a === 'en') || a.localeCompare(b));
const write = (code, data) => writeFileSync(resolve(DIR, `${code}.json`), `${JSON.stringify(data, null, 2)}\n`);

// The same keys in the same order as English: known translations stay, the others are "".
const like = (english, own) => Object.fromEntries(Object.keys(english).map((k) => [k, own?.[k] ?? '']));
export function inStep(code, english) {
  const own = read(code);
  return { language: own.language, site: like(english.site, own.site), text: like(english.text, own.text), commands: like(english.commands, own.commands), content: own.content ?? {} };
}

function main([command, code, ...name]) {
  const found = collect();
  const before = read('en');
  const english = {
    language: before.language,
    // Keys made on the fly, like t(`door_${key}`), are kept: the script cannot see them.
    site: before.site,
    text: Object.fromEntries([...found.text].sort((a, b) => a.localeCompare(b, 'en')).map((s) => [s, s])),
    commands: Object.fromEntries([...found.names].sort().map((s) => [s, s])),
    content: before.content,
  };
  const lost = [...found.site].filter((k) => !(k in before.site));
  if (lost.length) { console.error(`Add to "site" in locales/en.json: ${lost.join(', ')}`); process.exitCode = 1; }

  if (command === 'check') {
    const bad = codes().filter((c) => JSON.stringify(c === 'en' ? english : inStep(c, english)) !== JSON.stringify(read(c)));
    if (bad.length) { console.error(`Out of step: ${bad.join(', ')}. Run "npm run locales".`); process.exitCode = 1; }
    return;
  }
  if (command === 'add') {
    if (!/^[a-z]{2,3}(-[A-Z][A-Za-z]{1,3}|-[0-9]{3})?$/.test(code ?? '') || !name.length) { console.error('Usage: npm run locales -- add sv Svenska'); process.exitCode = 1; return; }
    if (existsSync(resolve(DIR, `${code}.json`))) { console.error(`locales/${code}.json exists already.`); process.exitCode = 1; return; }
    write(code, { language: { name: name.join(' '), english: new Intl.DisplayNames('en', { type: 'language' }).of(code), discord: [code] }, site: {}, text: {}, commands: {}, content: {} });
    console.log(`locales/${code}.json is ready. "discord" holds the codes of Discord for this language: https://docs.discord.com/developers/reference#locales`);
  }
  write('en', english);
  for (const c of codes().filter((x) => x !== 'en')) {
    const next = inStep(c, english);
    write(c, next);
    const all = [...Object.values(next.site), ...Object.values(next.text)];
    const done = all.filter(Boolean).length;
    console.log(`${c.padEnd(6)} ${next.language.name.padEnd(20)} ${Math.floor((done / all.length) * 100)}%${done < all.length ? `  ${all.length - done} left` : ''}`);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
