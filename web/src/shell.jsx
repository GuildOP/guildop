import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Avatar, Loading } from './ui.jsx';
import { Home, News, Post, CmsPage, FeedPage, NotFound } from './pages/public.jsx';
import Staff from './pages/staff.jsx';
import { Members, Member, Leaderboard } from './pages/members.jsx';
import Profile from './pages/profile.jsx';

// Most visitors never open these: they load when needed.
const Docs = lazy(() => import('./pages/docs.jsx'));
const Admin = lazy(() => import('./pages/admin.jsx'));

const MODES = [['dark', '🌙', 'Dark'], ['semi', '◐', 'Semi-dark'], ['light', '☀', 'Light']];

export function ThemeSwitch() {
  const { mode, pickMode } = useApp();
  return (
    <div className="seg" role="group" aria-label="Theme">
      {MODES.map(([m, icon, label]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => pickMode(m)} title={label} aria-label={label} aria-pressed={mode === m}>{icon}</button>)}
    </div>
  );
}

// Reading comfort: kept in this browser only. The system settings of the visitor are the starting point.
const COMFORT = [
  ['size', { en: 'Text size', fr: 'Taille du texte' }, [['', { en: 'Normal', fr: 'Normale' }], ['big', { en: 'Big', fr: 'Grande' }], ['bigger', { en: 'Bigger', fr: 'Très grande' }]]],
  ['contrast', { en: 'Contrast', fr: 'Contraste' }, [['', { en: 'Normal', fr: 'Normal' }], ['high', { en: 'High', fr: 'Élevé' }]]],
  ['letters', { en: 'Letters', fr: 'Lettres' }, [['', { en: 'Normal', fr: 'Normales' }], ['easy', { en: 'Easier to read with dyslexia', fr: 'Plus faciles à lire avec une dyslexie' }]]],
  ['motion', { en: 'Animations', fr: 'Animations' }, [['', { en: 'Like my device', fr: 'Comme mon appareil' }], ['less', { en: 'None', fr: 'Aucune' }]]],
];
const readComfort = () => { try { return JSON.parse(localStorage.getItem('comfort')) ?? { contrast: matchMedia('(prefers-contrast: more)').matches ? 'high' : '' }; } catch { return {}; } };
const applyComfort = (c) => { for (const [key] of COMFORT) { if (c[key]) document.documentElement.dataset[key] = c[key]; else delete document.documentElement.dataset[key]; } if (c.letters === 'easy') import('./easy-letters.js'); };
applyComfort(readComfort());

function Comfort() {
  const { locale } = useApp();
  const L = (o) => o[locale] ?? o.en;
  const [c, setC] = useState(readComfort);
  const set = (key, v) => { const next = { ...c, [key]: v }; setC(next); localStorage.setItem('comfort', JSON.stringify(next)); applyComfort(next); };
  return (
    <Dropdown className="comfort-dd" align="right" role="group" title={L({ en: 'Reading comfort', fr: 'Confort de lecture' })} label={<><span aria-hidden="true">Aa</span><span className="sr-only">{L({ en: 'Reading comfort', fr: 'Confort de lecture' })}</span></>}>
      <div className="comfort">{COMFORT.map(([key, title, options]) => (
        <fieldset key={key}><legend>{L(title)}</legend>{options.map(([v, label]) => <label key={v}><input type="radio" name={`comfort-${key}`} checked={(c[key] ?? '') === v} onChange={() => set(key, v)} />{L(label)}</label>)}</fieldset>
      ))}</div>
    </Dropdown>
  );
}

// A small menu that opens on click and closes on outside click, Escape or navigation.
function Dropdown({ label, children, className = '', align = 'left', role = 'menu', title }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className={`dd ${className}`} ref={ref}>
      <button type="button" className={`navlink dd-btn${open ? ' on' : ''}`} aria-expanded={open} aria-haspopup={role === 'menu' ? 'menu' : 'true'} title={title} onClick={() => setOpen(!open)}>{label}<span className="caret" aria-hidden="true">▾</span></button>
      {open && <div className={`dd-menu ${align}`} role={role}>{children}</div>}
    </div>
  );
}

function Pages() {
  return (
    <Suspense fallback={<Loading />}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news" element={<News />} />
      <Route path="/news/:slug" element={<Post />} />
      <Route path="/feed/:id" element={<FeedPage />} />
      <Route path="/docs" element={<Docs />} />
      <Route path="/docs/:slug" element={<Docs />} />
      <Route path="/staff" element={<Staff />} />
      <Route path="/p/:slug" element={<CmsPage />} />
      <Route path="/members" element={<Members />} />
      <Route path="/members/:id" element={<Member />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/me" element={<Profile />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes></Suspense>
  );
}

function Footer() {
  const { site, t } = useApp();
  return (
    <footer className="foot">
      <span>{site.settings.footer || `© ${new Date().getFullYear()} ${site.settings.name}`}</span>
      <Link to="/p/privacy">{t('privacy')}</Link>
      <span className="spacer" />
      <a className="host-link" href="https://guildop.xyz/host" target="_blank" rel="noopener">{t('hostLink')}</a>
      <span className="muted">Powered by GuildOP</span>
    </footer>
  );
}

function useLinks() {
  const { site, t, names } = useApp();
  const pages = site.nav.map((p) => [`/p/${p.slug}`, p.title, '§']);
  const community = [['/staff', names.staff, '🛡'], ['/members', t('members'), '👥'], ['/leaderboard', t('leaderboard'), '🏆'], ...site.feeds.map((f) => [`/feed/${f.id}`, f.title, '#'])];
  const inline = [['/', t('home'), '⌂'], ['/news', names.news, '✎'], ['/docs', t('docs'), '?'], ...pages.slice(0, 1)];
  const more = pages.slice(1);
  return { inline, community, more, all: [...inline, ...community, ...more] };
}

function UserArea() {
  const { me, t, locale, toggleLang, reloadMe } = useApp();
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); await reloadMe(); };
  return (
    <div className="user-area">
      <ThemeSwitch />
      <Comfort />
      <button className="icon" onClick={toggleLang} title={t('language')} aria-label={t('language')}><b className="lang" aria-hidden="true">{locale === 'fr' ? 'EN' : 'FR'}</b></button>
      {me.admin && <Link to="/admin" className="btn admin-btn"><span aria-hidden="true">⚙</span> {t('admin')}</Link>}
      {me.user ? (
        <Dropdown className="user-dd" align="right" label={<><Avatar src={me.user.avatarUrl} size={26} /><span className="uname">{me.user.username}</span></>}>
          <Link to="/me" role="menuitem">{t('settings')}</Link>
          <button type="button" role="menuitem" onClick={logout}>{t('signOut')}</button>
        </Dropdown>
      ) : <a className="btn primary" href="/api/auth/login">{t('signIn')}</a>}
    </div>
  );
}

function Brand() {
  const { site } = useApp();
  return (
    <Link to="/" className="brand">
      {site.guild.icon ? <img src={site.guild.icon} alt="" /> : <span className="brand-fallback">{site.settings.name.slice(0, 2)}</span>}
      <strong>{site.settings.name}</strong>
    </Link>
  );
}

function TopShell() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const { t, me } = useApp();
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = useLinks();
  const item = ([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `navlink${isActive ? ' on' : ''}`}>{label}</NavLink>;
  const menuItem = ([to, label]) => <NavLink key={to} to={to} role="menuitem">{label}</NavLink>;
  return (
    <div className="site">
      <header className="topbar">
        <div className="topbar-in">
          <Brand />
          <nav className="topnav" aria-label="Main">
            {links.inline.map(item)}
            {links.community.length > 0 && <Dropdown label={t('community')}>{links.community.map(menuItem)}</Dropdown>}
            {links.more.length > 0 && <Dropdown label={t('more')}>{links.more.map(menuItem)}</Dropdown>}
          </nav>
          <UserArea />
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        </div>
        {open && <nav className="mobile-nav">{links.all.map(item)}{me.admin && <NavLink to="/admin" className="navlink">⚙ {t('admin')}</NavLink>}</nav>}
      </header>
      <main className="main" id="main" tabIndex={-1}><Pages /></main>
      <Footer />
    </div>
  );
}

function SideShell() {
  const { site, me, t } = useApp();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = useLinks().all;
  return (
    <div className={`app${open ? ' menu-open' : ''}`}>
      <nav className="rail" aria-label="Servers">
        <Link to="/" className="rail-item active" title={site.settings.name}>
          {site.guild.icon ? <img src={site.guild.icon} alt="" /> : <span>{site.settings.name.slice(0, 2)}</span>}
        </Link>
        {me.admin && <><hr /><Link to="/admin" className="rail-item gear" title={t('admin')} aria-label={t('admin')}>⚙</Link></>}
      </nav>
      <aside className="side">
        <Link to="/" className="side-head" style={site.guild.banner ? { backgroundImage: `linear-gradient(transparent 30%, var(--side)), url(${site.guild.banner})` } : undefined}><strong>{site.settings.name}</strong></Link>
        <div className="chans">
          {links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `chan${isActive ? ' on' : ''}`}><span className="hash">{icon}</span>{label}</NavLink>)}
        </div>
        <div className="userbar"><UserArea /></div>
      </aside>
      <div className="main-wrap">
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        <main className="main" id="main" tabIndex={-1}><Pages /></main>
        <Footer />
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}

// Shown once: there is nothing to accept, because nothing is tracked.
function CookieNote() {
  const { t } = useApp();
  const [seen, setSeen] = useState(() => localStorage.getItem('cookieNote') === '1');
  if (seen) return null;
  return (
    <aside className="cookie-note" aria-label={t('privacy')}>
      <p>{t('cookieNote')} <Link to="/p/privacy">{t('privacy')}</Link></p>
      <button type="button" className="btn primary" onClick={() => { localStorage.setItem('cookieNote', '1'); setSeen(true); }}>OK</button>
    </aside>
  );
}

export default function Shell() {
  const { site, t } = useApp();
  return (
    <>
      <a className="skip" href="#main">{t('skip')}</a>
      {site.settings.theme.layout === 'side' ? <SideShell /> : <TopShell />}
      <CookieNote />
    </>
  );
}
