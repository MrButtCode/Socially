import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import Composer from './Composer';
import SearchBox from './SearchBox';
import SuggestedUsers from './SuggestedUsers';

export default function Layout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [composerOpen, setComposerOpen] = useState(false);
  const [postVersion, setPostVersion] = useState(0);

  const links = [
    ['/', '⌂', 'Home Feed'],
    ['/explore', '⌕', 'Explore'],
    ['/reels', '▶', 'Reels'],
    ['/messages', '✉', 'Messages'],
    [`/profile/${user?.username}`, '◉', 'My Profile'],
    ['/notifications', '♧', 'Notifications'],
    ['/settings', '⚙', 'Settings'],
  ];

  function created() {
    setComposerOpen(false);
    setPostVersion((v) => v + 1);
    toast('Posted! Your post is live.');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">social<span>ly.</span></Link>
        <SearchBox />
        <div className="top-actions">
          <Link className="icon-btn" to="/messages" title="Messages" aria-label="Messages">✉</Link>
          <Link className="icon-btn" to="/notifications" title="Notifications" aria-label="Notifications">♧</Link>
          <Link className="user-chip" to={`/profile/${user?.username}`}>
            <Avatar user={user} />
            <span className="user-details"><strong>{user?.fullName || user?.username}</strong><small>@{user?.username}</small></span>
          </Link>
          <button className="logout-btn" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <nav className="nav">
            {links.map(([to, icon, label]) => (
              <NavLink key={label} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                <span className="ico">{icon}</span><span className="nav-label">{label}</span>
              </NavLink>
            ))}
          </nav>
          <button className="side-create" onClick={() => setComposerOpen(true)}>+ Create post</button>
          <div className="side-note">A little space to share your world.<br />© 2026 Socially</div>
        </aside>

        <main className="main">
          <Outlet context={{ postVersion, openComposer: () => setComposerOpen(true) }} />
        </main>

        <aside className="rightbar">
          <div className="panel">
            <Link className="profile-mini" to={`/profile/${user?.username}`}>
              <Avatar user={user} />
              <div className="info"><strong>{user?.fullName || user?.username}</strong><small>@{user?.username}</small></div>
            </Link>
          </div>
          <SuggestedUsers />
        </aside>
      </div>

      <button className="fab" onClick={() => setComposerOpen(true)} aria-label="Create post">+</button>
      {composerOpen && <Composer onClose={() => setComposerOpen(false)} onCreated={created} />}
    </div>
  );
}
