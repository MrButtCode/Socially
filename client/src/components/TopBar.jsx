import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/theme';
import Avatar from './Avatar';
import SearchBox from './SearchBox';

export default function TopBar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  return (
    <header className="topbar">
      <Link className="brand" to="/">social<span>ly.</span></Link>
      <SearchBox />
      <div className="top-actions">
        <button type="button" className="icon-btn theme-toggle" onClick={toggle}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? '☀' : '☾'}</button>
        <Link className="icon-btn desktop-action" to="/messages" aria-label="Messages">✉︎</Link>
        <Link className="icon-btn desktop-action" to="/notifications" aria-label="Notifications">♧</Link>
        <Link className="user-chip" to={`/profile/${user?.username}`} aria-label="My profile">
          <Avatar user={user} />
          <span className="user-details"><strong>{user?.fullName || user?.username}</strong><small>@{user?.username}</small></span>
        </Link>
        <button className="logout-btn" onClick={logout}>Log out</button>
      </div>
    </header>
  );
}
