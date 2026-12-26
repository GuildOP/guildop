import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

// ---- Languages ------------------------------------------------------------------
// The server says in <html lang data-base> which language an address is in: "/de/news" is German, and an address
// without a prefix is in the language of the site. Behind the development server there is no data-base: the language
// picked in the menu is used, or the one of the site.
const html = document.documentElement;
export const BASE = html.dataset.base ?? '';
const served = html.dataset.base === undefined ? null : html.lang;

const files = new Map();
// The words of one language: { code, dir, site, text }.
export function wordsOf(code) {
  if (!files.has(code)) {
    const file = api(`/locales/${code}`).then((w) => { Object.setPrototypeOf(w.text, null); return w; });
    file.catch(() => files.delete(code));
    files.set(code, file);
  }
  return files.get(code);
}
// Says a sentence in one language: say('Hello {name}', { name }) or say({ en: 'Hello', fr: 'Bonjour' }).
const speaker = (words) => (o, vars) => {
  const en = typeof o === 'string' ? o : o?.en;
  const said = (typeof o === 'object' && o?.[words.code]) || words.text[en] || en || '';
  return vars ? said.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : said;
};
// What members read is in the language of the site, whatever the admin reads the panel in. Null until it is loaded.
export function useSay(code) {
  const { site, locale, L } = useApp();
  const want = code ?? site.settings.locale;
  const [words, setWords] = useState(null);
  useEffect(() => { let old = false; if (want !== locale) wordsOf(want).then((w) => { if (!old) setWords(w); }, () => {}); return () => { old = true; }; }, [want, locale]);
  return useMemo(() => (want === locale ? L : words?.code === want ? speaker(words) : null), [want, locale, L, words]);
}
// Every { en: '…' } inside a value becomes the sentence.
export const sayAll = (say, v) => (Array.isArray(v) ? v.map((x) => sayAll(say, x)) : v && typeof v === 'object' ? (typeof v.en === 'string' ? say(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sayAll(say, x)]))) : v);

// ---- The app --------------------------------------------------------------------
export function AppProvider({ children }) {
  const [site, setSite] = useState(null);
  const [me, setMe] = useState(null);
  const [words, setWords] = useState(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState(() => localStorage.getItem('mode'));

  const locale = words?.code;
  const reloadMe = useCallback(() => api('/me').then(setMe), []);
  const reloadSite = useCallback(() => api(`/site?lang=${locale}`).then(setSite), [locale]);
  useEffect(() => {
    (async () => {
      const saved = localStorage.getItem('lang');
      const want = served ?? saved;
      const [s, m] = await Promise.all([api(`/site${want ? `?lang=${want}` : ''}`), api('/me'), served && wordsOf(served)]);
      const known = (code) => s.languages.some((l) => l.code === code);
      // Someone who picked a language gets it on every address that does not name one.
      if (served && !BASE && saved !== served && known(saved)) return location.replace(`/${saved}${location.pathname}${location.search}${location.hash}`);
      setWords(await wordsOf(known(want) ? want : s.settings.locale));
      setSite(s);
      setMe(m);
    })().catch(() => setFailed(true));
  }, []);

  const t = useCallback((k) => words?.site[k] ?? k, [words]);
  const L = useMemo(() => (words ? speaker(words) : () => ''), [words]);
  // The same page in another language, and what a click on it remembers.
  const inLanguage = (code, path = `${location.pathname.slice(BASE.length) || '/'}${location.search}`) => `${code === site.settings.locale ? '' : `/${code}`}${path}`;
  const pickLanguage = (code) => { localStorage.setItem('lang', code); if (!served) location.reload(); };

  // Theme: the owner's choices, with the visitor free to pick dark, semi-dark or light for themselves.
  const theme = site?.settings.theme;
  const effectiveMode = mode ?? theme?.mode ?? 'dark';
  const applyTheme = useCallback((th, m) => {
    html.dataset.theme = m ?? th.mode;
    html.dataset.preset = th.preset;
    html.dataset.radius = th.radius;
    html.dataset.font = th.font;
    html.dataset.layout = th.layout;
    html.dataset.hero = th.hero;
    if (th.accent) html.style.setProperty('--accent-custom', th.accent); else html.style.removeProperty('--accent-custom');
  }, []);
  useEffect(() => {
    if (!site) return;
    applyTheme(site.settings.theme, mode);
    html.lang = words.code;
    html.dir = words.dir;
    if (site.guild.icon) document.querySelector('link[rel=icon]').href = site.guild.icon;
  }, [site, words, mode, applyTheme]);
  const pickMode = (m) => { localStorage.setItem('mode', m); setMode(m); };

  const names = { news: site?.settings.newsName || t('news'), staff: site?.settings.staffName || t('staff') };

  if (failed) return <div className="center-screen">Cannot reach the server.</div>;
  if (!site || !me || !words) return <div className="center-screen"><div className="spinner" /></div>;
  return <Ctx.Provider value={{ site, me, t, L, names, locale, inLanguage, pickLanguage, mode: effectiveMode, pickMode, applyTheme, reloadMe, reloadSite }}>{children}</Ctx.Provider>;
}
