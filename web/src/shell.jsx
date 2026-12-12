import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Avatar } from './ui.jsx';
import { Home, News, Post, CmsPage, FeedPage, NotFound } from './pages/public.jsx';
import Staff from './pages/staff.jsx';
import { Members, Member, Leaderboard } from './pages/members.jsx';
import Profile from './pages/profile.jsx';
import Admin from './pages/admin.jsx';

const MODES = [['dark', '🌙', 'Dark'], ['semi', '◐', 'Semi-dark'], ['light', '☀', 'Light']];

export function ThemeSwitch() {
  const { mode, pickMode } = useApp();
  return (
    <div className="seg" role="group" aria-label="Theme">
      {MODES.map(([m, icon, label]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => pickMode(m)} title={label} aria-label={label} aria-pressed={mode === m}>{icon}</button>)}
    </div>
  );
}

function Pages() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news" element={<News />} />
      <Route path="/news/:slug" element={<Post />} />
      <Route path="/feed/:id" element={<FeedPage />} />
      <Route path="/staff" element={<Staff />} />
      <Route path="/p/:slug" element={<CmsPage />} />
      <Route path="/members" element={<Members />} />
      <Route path="/members/:id" element={<Member />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/me" element={<Profile />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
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
  return [
    ['/', t('home'), '⌂'], ['/news', names.news, '✎'], ['/staff', names.staff, '🛡'], ['/members', t('members'), '👥'], ['/leaderboard', t('leaderboard'), '🏆'],
    ...site.feeds.map((f) => [`/feed/${f.id}`, f.title, '#']),
    ...site.nav.map((p) => [`/p/${p.slug}`, p.title, '§']),
  ];
}

function UserArea() {
  const { me, t, toggleLang, reloadMe } = useApp();
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); await reloadMe(); };
  return (
    <div className="user-area">
      <ThemeSwitch />
      <button className="icon" onClick={toggleLang} title={t('language')} aria-label={t('language')}>🌐</button>
      {me.admin && <Link to="/admin" className="icon gear" title={t('admin')} aria-label={t('admin')}>⚙</Link>}
      {me.user ? (
        <>
          <Link to="/me" className="who" title={t('settings')}><Avatar src={me.user.avatarUrl} size={30} /><span>{me.user.username}</span></Link>
          <button className="icon" onClick={logout} title={t('signOut')} aria-label={t('signOut')}>⏻</button>
        </>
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
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = useLinks();
  const nav = links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `navlink${isActive ? ' on' : ''}`}>{label}</NavLink>);
  return (
    <div className="site">
      <header className="topbar">
        <div className="topbar-in">
          <Brand />
          <nav className="topnav" aria-label="Main">{nav}</nav>
          <UserArea />
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        </div>
        {open && <nav className="mobile-nav">{nav}</nav>}
      </header>
      <main className="main"><Pages /></main>
      <Footer />
    </div>
  );
}

function SideShell() {
  const { site, me, t } = useApp();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = useLinks();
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
        <main className="main"><Pages /></main>
        <Footer />
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}

export default function Shell() {
  const { site } = useApp();
  return site.settings.theme.layout === 'side' ? <SideShell /> : <TopShell />;
}
