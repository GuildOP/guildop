import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { dict } from './i18n.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [site, setSite] = useState(null);
  const [me, setMe] = useState(null);
  const [lang, setLang] = useState(() => localStorage.getItem('lang'));
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState(() => localStorage.getItem('mode'));

  const reloadMe = useCallback(() => api('/me').then(setMe), []);
  const reloadSite = useCallback(() => api('/site').then(setSite), []);
  useEffect(() => {
    Promise.all([reloadSite(), reloadMe()]).catch(() => setFailed(true));
  }, [reloadSite, reloadMe]);

  const locale = lang ?? site?.settings.locale ?? 'en';
  const t = useMemo(() => (k) => dict[locale]?.[k] ?? dict.en[k] ?? k, [locale]);
  const toggleLang = () => {
    const next = locale === 'en' ? 'fr' : 'en';
    localStorage.setItem('lang', next);
    setLang(next);
  };

  // Theme: the owner's choices, with the visitor free to pick dark, semi-dark or light for themselves.
  const theme = site?.settings.theme;
  const effectiveMode = mode ?? theme?.mode ?? 'dark';
  const applyTheme = useCallback((th, m) => {
    const el = document.documentElement;
    el.dataset.theme = m ?? th.mode;
    el.dataset.preset = th.preset;
    el.dataset.radius = th.radius;
    el.dataset.font = th.font;
    el.dataset.layout = th.layout;
    el.dataset.hero = th.hero;
    if (th.accent) el.style.setProperty('--accent-custom', th.accent); else el.style.removeProperty('--accent-custom');
  }, []);
  useEffect(() => {
    if (!site) return;
    applyTheme(site.settings.theme, mode);
    document.documentElement.lang = locale;
    document.title = site.settings.name;
    if (site.guild.icon) document.querySelector('link[rel=icon]').href = site.guild.icon;
  }, [site, locale, mode, applyTheme]);
  const pickMode = (m) => { localStorage.setItem('mode', m); setMode(m); };

  const names = { news: site?.settings.newsName || t('news'), staff: site?.settings.staffName || t('staff') };

  if (failed) return <div className="center-screen">Cannot reach the server.</div>;
  if (!site || !me) return <div className="center-screen"><div className="spinner" /></div>;
  return <Ctx.Provider value={{ site, me, t, names, locale, mode: effectiveMode, pickMode, applyTheme, toggleLang, reloadMe, reloadSite }}>{children}</Ctx.Provider>;
}
