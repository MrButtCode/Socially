import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';
import AuthPage from './pages/AuthPage';
import './App.css';

function AppLayout() {
  const { user, logout } = useAuth();
  const links = [
    ['/', '⌂', 'Home Feed'], ['/explore', '⌕', 'Explore'], ['/following', '♡', 'Following'],
    ['/messages', '✉', 'Messages'], ['/profile', '◉', 'My Profile'], ['/notifications', '♧', 'Notifications'], ['/settings', '⚙', 'Settings'],
  ];
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">social<span>ly.</span></Link>
        <div className="search"><input aria-label="Search" placeholder="Search people or posts..." disabled /></div>
        <div className="top-actions">
          <Link className="icon-btn" to="/messages" title="Messages" aria-label="Messages">✉</Link>
          <Link className="icon-btn" to="/notifications" title="Notifications" aria-label="Notifications">♧</Link>
          <div className="user-chip"><img className="avatar" src={user?.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces'} alt="" /><span className="user-details"><strong>{user?.fullName || user?.username}</strong><small>@{user?.username}</small></span></div>
          <button className="logout-btn" onClick={logout}>Log out</button>
        </div>
      </header>
      <div className="layout">
        <aside className="sidebar">
          <nav className="nav">{links.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}><span className="ico">{icon}</span><span className="nav-label">{label}</span></NavLink>)}</nav>
          <div className="side-note">A little space to share your world.<br />© 2026 Socially</div>
        </aside>
        <main className="main"><Routes>
          <Route path="/" element={<Page title={`Welcome to Socially, ${user?.fullName?.split(' ')[0] || user?.username} ✨`} description="Your community feed will appear here as we build Phase C." />} />
          <Route path="/explore" element={<Page title="Explore" description="Discover conversations, creators and trending topics. Explore features are coming in Phase D." />} />
          <Route path="/following" element={<Page title="Following" description="Recent posts from people you follow will appear here." />} />
          <Route path="/messages" element={<Page title="Messages" description="Your conversations will be connected to the messaging API in Phase F." />} />
          <Route path="/profile" element={<Page title="My Profile" description="Your profile details will be loaded from your account and editable in a later phase." />} />
          <Route path="/notifications" element={<Page title="Notifications" description="Your likes, comments and follow notifications will appear here in Phase E." />} />
          <Route path="/settings" element={<Page title="Settings" description="Profile settings, privacy and dark mode will be added in Phase E." />} />
          <Route path="*" element={<Page title="Page not found" description="The page you are looking for does not exist." />} />
        </Routes></main>
        <aside className="rightbar">
          <div className="panel"><div className="profile-mini"><img className="avatar" src={user?.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces'} alt="" /><div className="info"><strong>{user?.fullName || user?.username}</strong><small>@{user?.username}</small></div></div></div>
          <div className="panel"><h3 className="panel-title">Your Socially space</h3><p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.7, margin: 0 }}>Your account is connected. We will add posts, people and activity as the remaining phases are completed.</p></div>
        </aside>
      </div>
    </div>
  );
}

function Page({ title, description }) {
  return <section className="page-placeholder"><h1>{title}</h1><p>{description}</p></section>;
}

function AppRoutes() {
  return <Routes>
    <Route element={<GuestRoute />}>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
    </Route>
    <Route element={<ProtectedRoute />}><Route path="/*" element={<AppLayout />} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
