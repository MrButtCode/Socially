import { useTheme } from '../context/theme';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Settings() {
  const { preference, setPreference } = useTheme();
  const { user, logout } = useAuth();
  return (
    <section className="page-placeholder settings-page">
      <h1>Settings</h1>
      <div className="settings-row"><div><h2>Appearance</h2><p>Choose how Socially looks on this device.</p></div>
        <select aria-label="Appearance" value={preference} onChange={(e) => setPreference(e.target.value)}>
          <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </div>
      <div className="settings-row"><div><h2>Your account</h2><p>Manage your profile.</p></div>
        <Link className="secondary" to={`/profile/${user?.username}`}>My profile</Link></div>
      <div className="settings-row"><div><h2>Community Guidelines</h2></div><Link className="secondary" to="/guidelines">Read</Link></div>
      {user?.role === 'admin' && <div className="settings-row"><div><h2>Moderation</h2></div><Link className="secondary" to="/admin">Admin panel</Link></div>}
      <div className="settings-row"><div><h2>Session</h2><p>Sign out of this device.</p></div><button className="secondary" onClick={logout}>Log out</button></div>
    </section>
  );
}
