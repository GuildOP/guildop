import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Icon } from './icons.jsx';
import { Avatar, Loading, SignIn } from './ui.jsx';
import { Home, News, Post, CmsPage, FeedPage, NotFound } from './pages/public.jsx';
import Staff from './pages/staff.jsx';
import { Members, Member, Leaderboard } from './pages/members.jsx';
import Profile from './pages/profile.jsx';

// Most visitors never open these: they load when needed.
const Docs = lazy(() => import('./pages/docs.jsx'));
const Admin = lazy(() => import('./pages/admin.jsx'));
const TicketPage = lazy(() => import('./pages/tickets.jsx'));

const MODES = [['dark', 'moon', 'modeDark'], ['semi', 'half', 'modeSemi'], ['light', 'sun', 'modeLight']];

export function ThemeSwitch() {
  const { mode, pickMode, t, L } = useApp();
  return (
    <div className="seg" role="group" aria-label={L('Theme')}>
      {MODES.map(([m, icon, label]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => pickMode(m)} title={t(label)} aria-label={t(label)} aria-pressed={mode === m}><Icon name={icon} size={16} /></button>)}
    </div>
  );
}

// Reading comfort: kept in this browser only. The system settings of the visitor are the starting point.
const COMFORT = [
  ['size', { en: 'Text size' }, [['', { en: 'Normal' }], ['big', { en: 'Big' }], ['bigger', { en: 'Bigger' }]]],
  ['contrast', { en: 'Contrast' }, [['', { en: 'Normal' }], ['high', { en: 'High' }]]],
  ['letters', { en: 'Letters' }, [['', { en: 'Normal' }], ['easy', { en: 'Easier to read with dyslexia' }]]],
  ['motion', { en: 'Animations' }, [['', { en: 'Like my device' }], ['less', { en: 'None' }]]],
];
const readComfort = () => { try { return JSON.parse(localStorage.getItem('comfort')) ?? { contrast: matchMedia('(prefers-contrast: more)').matches ? 'high' : '' }; } catch { return {}; } };
const applyComfort = (c) => { for (const [key] of COMFORT) { if (c[key]) document.documentElement.dataset[key] = c[key]; else delete document.documentElement.dataset[key]; } if (c.letters === 'easy') import('./easy-letters.js'); };
applyComfort(readComfort());

function Comfort() {
  const { L } = useApp();
  const [c, setC] = useState(readComfort);
  const set = (key, v) => { const next = { ...c, [key]: v }; setC(next); localStorage.setItem('comfort', JSON.stringify(next)); applyComfort(next); };
  return (
    <Dropdown className="comfort-dd" align="right" role="group" title={L('Reading comfort')} label={<><span aria-hidden="true">Aa</span><span className="sr-only">{L('Reading comfort')}</span></>}>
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

// A page that fails says so, and the menu stays. Without this, React removes the whole site and leaves it blank.
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(before) { if (this.state.failed && before.path !== this.props.path) this.setState({ failed: false }); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Pages() {
  const { site, t } = useApp();
  const { pathname } = useLocation();
  const failed = <div className="empty" role="alert"><h2>{t('error')}</h2><button type="button" className="btn primary" onClick={() => location.reload()}>{t('reload')}</button></div>;
  return (
    <Guard path={pathname} fallback={failed}><Suspense fallback={<Loading />}><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news" element={<News />} />
      <Route path="/news/:slug" element={<Post />} />
      <Route path="/feed/:id" element={<FeedPage />} />
      {site.docs && <Route path="/docs" element={<Docs />} />}
      {site.docs && <Route path="/docs/:slug" element={<Docs />} />}
      <Route path="/staff" element={<Staff />} />
      <Route path="/p/:slug" element={<CmsPage />} />
      <Route path="/members" element={<Members />} />
      <Route path="/members/:id" element={<Member />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/me" element={<Profile />} />
      <Route path="/t/tickets/:id" element={<TicketPage />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<NotFound />} />
    </Routes></Suspense></Guard>
  );
}

function Footer() {
  const { site, t, L } = useApp();
  return (
    <footer className="foot">
      <span>{site.settings.footer || `© ${new Date().getFullYear()} ${site.settings.name}`}</span>
      <Link to="/p/privacy">{t('privacy')}</Link>
      <span className="spacer" />
      <a className="host-link" href="https://guildop.xyz/host" target="_blank" rel="noopener">{t('hostLink')}</a>
      <span className="muted">{L('Powered by GuildOP')}</span>
    </footer>
  );
}

// An entry of the menu: a page of this site, or another website in a new tab.
function MenuLink({ to, className, children, ...p }) {
  if (/^https:/.test(to)) return <a href={to} className={typeof className === 'function' ? className({ isActive: false }) : className} target="_blank" rel="noopener noreferrer" {...p}>{children} <span aria-hidden="true">↗</span></a>;
  return <NavLink to={to} end={to === '/'} className={className} {...p}>{children}</NavLink>;
}

function useLinks() {
  const { site, t, names } = useApp();
  const pages = site.nav.map((p) => [p.link || `/p/${p.slug}`, p.title, 'page']);
  const community = [['/staff', names.staff, 'shield'], ['/members', t('members'), 'members'], ['/leaderboard', t('leaderboard'), 'trophy'], ...site.feeds.map((f) => [`/feed/${f.id}`, f.title, 'hash'])];
  const inline = [['/', t('home'), 'home'], ['/news', names.news, 'news'], ...(site.docs ? [['/docs', t('docs'), 'docs']] : []), ...pages.slice(0, site.docs ? 1 : 2)];
  const more = pages.slice(site.docs ? 1 : 2);
  return { inline, community, more, all: [...inline, ...community, ...more] };
}

// Real links: a language is another address of the same page.
function LanguageMenu() {
  const { site, L, locale, inLanguage, pickLanguage } = useApp();
  useLocation(); // the links follow the page
  return (
    <Dropdown className="lang-dd" align="right" title={L('Language')} label={<><Icon name="globe" /><b className="lang" aria-hidden="true">{locale.slice(0, 2).toUpperCase()}</b><span className="sr-only">{L('Language')}</span></>}>
      {site.languages.map((l) => <a key={l.code} href={inLanguage(l.code)} lang={l.code} hrefLang={l.code} role="menuitem" aria-current={l.code === locale || undefined} onClick={() => pickLanguage(l.code)}>{l.name}</a>)}
    </Dropdown>
  );
}

function UserArea() {
  const { me, t, reloadMe } = useApp();
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); await reloadMe(); };
  return (
    <div className="user-area">
      <ThemeSwitch />
      <Comfort />
      <LanguageMenu />
      {(me.admin || me.tickets) && <Link to="/admin" className="btn admin-btn"><Icon name="dashboard" /> {t('admin')}</Link>}
      {me.user ? (
        <Dropdown className="user-dd" align="right" label={<><Avatar src={me.user.avatarUrl} size={26} /><span className="uname">{me.user.username}</span></>}>
          <Link to="/me" role="menuitem">{t('settings')}</Link>
          <button type="button" role="menuitem" onClick={logout}>{t('signOut')}</button>
        </Dropdown>
      ) : <SignIn />}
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

// The words of the menu depend on the language, the server and its pages: when they do not fit, the menu folds behind a button.
function useFolded(content) {
  const bar = useRef(null);
  const needs = useRef(0);
  const [folded, setFolded] = useState(false);
  useLayoutEffect(() => { needs.current = 0; setFolded(false); }, [content]);
  useLayoutEffect(() => {
    const el = bar.current;
    const measure = () => {
      if (!folded && el.scrollWidth > el.clientWidth) { needs.current = el.scrollWidth; setFolded(true); }
      else if (folded && el.clientWidth >= needs.current) setFolded(false);
    };
    measure();
    const seen = new ResizeObserver(measure);
    for (const e of [el, ...el.children]) seen.observe(e);
    return () => seen.disconnect();
  }, [folded, content]);
  return [bar, folded];
}

function TopShell() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const { t, me, locale } = useApp();
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = useLinks();
  const [bar, folded] = useFolded([locale, me.user?.username, me.admin, ...links.all.map(([, label]) => label)].join('|'));
  const item = ([to, label]) => <MenuLink key={to + label} to={to} className={({ isActive }) => `navlink${isActive ? ' on' : ''}`}>{label}</MenuLink>;
  const menuItem = ([to, label]) => <MenuLink key={to + label} to={to} role="menuitem">{label}</MenuLink>;
  return (
    <div className="site">
      <header className={`topbar${folded ? ' folded' : ''}`}>
        <div className="topbar-in" ref={bar}>
          <Brand />
          <nav className="topnav" aria-label="Main">
            {links.inline.map(item)}
            {links.community.length > 0 && <Dropdown label={t('community')}>{links.community.map(menuItem)}</Dropdown>}
            {links.more.length > 0 && <Dropdown label={t('more')}>{links.more.map(menuItem)}</Dropdown>}
          </nav>
          <UserArea />
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon name="menu" size={20} /></button>
        </div>
        {folded && open && <nav className="mobile-nav">{links.all.map(item)}{(me.admin || me.tickets) && <NavLink to="/admin" className="navlink"><Icon name="dashboard" /> {t('admin')}</NavLink>}<div className="mobile-tools"><ThemeSwitch /><Comfort /><LanguageMenu /></div></nav>}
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
        {(me.admin || me.tickets) && <><hr /><Link to="/admin" className="rail-item gear" title={t('admin')} aria-label={t('admin')}><Icon name="dashboard" size={24} /></Link></>}
      </nav>
      <aside className="side">
        <Link to="/" className="side-head" style={site.guild.banner ? { backgroundImage: `linear-gradient(transparent 30%, var(--side)), url(${site.guild.banner})` } : undefined}><strong>{site.settings.name}</strong></Link>
        <div className="chans">
          {links.map(([to, label, icon]) => <MenuLink key={to + label} to={to} className={({ isActive }) => `chan${isActive ? ' on' : ''}`}><span className="hash"><Icon name={icon} /></span>{label}</MenuLink>)}
        </div>
        <div className="userbar"><UserArea /></div>
      </aside>
      <div className="main-wrap">
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon name="menu" size={20} /></button>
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
