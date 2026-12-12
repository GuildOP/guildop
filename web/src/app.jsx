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

  // Accent color and tab title/icon follow the site settings.
  useEffect(() => {
    if (!site) return;
    document.documentElement.style.setProperty('--accent', site.settings.accent);
    document.documentElement.lang = locale;
    document.title = site.settings.name;
    if (site.guild.icon) document.querySelector('link[rel=icon]').href = site.guild.icon;
  }, [site, locale]);

  const names = { news: site?.settings.newsName || t('news'), staff: site?.settings.staffName || t('staff') };

  if (failed) return <div className="center-screen">Cannot reach the server.</div>;
  if (!site || !me) return <div className="center-screen"><div className="spinner" /></div>;
  return <Ctx.Provider value={{ site, me, t, names, locale, toggleLang, reloadMe, reloadSite }}>{children}</Ctx.Provider>;
}
