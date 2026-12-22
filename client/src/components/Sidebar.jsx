import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ onCreate }) {
  const { user } = useAuth();
  const links = [
    ['/', '⌂', 'Home Feed', 'Home'], ['/explore', '⌕', 'Explore', 'Explore'],
    ['/reels', '▶︎', 'Reels', 'Reels'], ['/messages', '✉︎', 'Messages', 'Chat'],
    [`/profile/${user?.username}`, '◉', 'My Profile', 'Profile'],
    ['/notifications', '♧', 'Notifications', 'Alerts'], ['/settings', '⚙︎', 'Settings', 'Settings'],
  ];
  return (
    <aside className="sidebar">
      <nav className="nav" aria-label="Main navigation">
        {links.map(([to, icon, label, short]) => (
          <NavLink key={label} to={to} end={to === '/'} aria-label={label} title={label}
            className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="ico" aria-hidden="true">{icon}</span>
            <span className="nav-label">{label}</span><span className="mobile-nav-label">{short}</span>
          </NavLink>
        ))}
        <button type="button" className="mobile-create" onClick={onCreate} aria-label="Create post">
          <span className="ico" aria-hidden="true">＋</span><span className="mobile-nav-label">Create</span>
        </button>
      </nav>
      <button className="side-create" onClick={onCreate}>+ Create post</button>
      <div className="side-note">© 2026 Socially</div>
    </aside>
  );
}
