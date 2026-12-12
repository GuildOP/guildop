import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { Avatar } from './ui.jsx';
import { Home, Blog, Post, CmsPage, NotFound } from './pages/public.jsx';
import { Members, Member, Leaderboard } from './pages/members.jsx';
import { Forum, ForumCategory, Thread } from './pages/forum.jsx';
import Profile from './pages/profile.jsx';
import Admin from './pages/admin.jsx';

export default function Shell() {
  const { site, me, t, toggleLang, reloadMe } = useApp();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    await reloadMe();
  };
  const link = (to, label, icon = '#') => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => `chan${isActive ? ' on' : ''}`}>
      <span className="hash">{icon}</span>{label}
    </NavLink>
  );

  return (
    <div className={`app${open ? ' menu-open' : ''}`}>
      <nav className="rail" aria-label="Servers">
        <Link to="/" className="rail-item active" title={site.settings.name}>
          {site.guild.icon ? <img src={site.guild.icon} alt="" /> : <span>{site.settings.name.slice(0, 2)}</span>}
        </Link>
        {me.admin && (
          <>
            <hr />
            <Link to="/admin" className="rail-item gear" title={t('admin')} aria-label={t('admin')}>⚙</Link>
          </>
        )}
      </nav>

      <aside className="side">
        <Link to="/" className="side-head" style={site.guild.banner ? { backgroundImage: `linear-gradient(transparent 30%, #2b2d31), url(${site.guild.banner})` } : undefined}>
          <strong>{site.settings.name}</strong>
        </Link>
        <div className="chans">
          {link('/', t('home'))}
          {link('/blog', t('blog'))}
          {link('/forum', t('forum'))}
          {link('/members', t('members'))}
          {link('/leaderboard', t('leaderboard'), '🏆')}
          {site.nav.length > 0 && <div className="cat">Info</div>}
          {site.nav.map((p) => <span key={p.slug}>{link(`/p/${p.slug}`, p.title)}</span>)}
        </div>
        <div className="userbar">
          {me.user ? (
            <>
              <Link to="/me" className="who" title={t('settings')}>
                <Avatar src={me.user.avatarUrl} size={32} />
                <span>{me.user.username}</span>
              </Link>
              <button className="icon" onClick={logout} title={t('signOut')} aria-label={t('signOut')}>⏻</button>
            </>
          ) : (
            <a className="btn primary wide" href="/api/auth/login">{t('signIn')}</a>
          )}
          <button className="icon" onClick={toggleLang} title={t('language')} aria-label={t('language')}>🌐</button>
        </div>
      </aside>

      <div className="main">
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Post />} />
          <Route path="/p/:slug" element={<CmsPage />} />
          <Route path="/members" element={<Members />} />
          <Route path="/members/:id" element={<Member />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/forum/c/:id" element={<ForumCategory />} />
          <Route path="/forum/t/:id" element={<Thread />} />
          <Route path="/me" element={<Profile />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <footer className="foot">
          <span>{site.settings.footer}</span>
          <Link to="/p/privacy">{t('privacy')}</Link>
          <span className="muted">Powered by GuildOP</span>
        </footer>
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </div>
  );
}
