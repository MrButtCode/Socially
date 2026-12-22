import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import Composer from './Composer';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import SuggestedUsers from './SuggestedUsers';

export default function Layout() {
  const { user } = useAuth();
  const toast = useToast();
  const [composerOpen, setComposerOpen] = useState(false);
  const [postVersion, setPostVersion] = useState(0);
  const openComposer = () => setComposerOpen(true);

  function created() {
    setComposerOpen(false);
    setPostVersion((v) => v + 1);
    toast('Posted! Your post is live.');
  }

  return (
    <div className="app-shell">
      <TopBar />
      <div className="layout">
        <Sidebar onCreate={openComposer} />
        <main className="main">
          <Outlet context={{ postVersion, openComposer }} />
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
      {composerOpen && <Composer onClose={() => setComposerOpen(false)} onCreated={created} />}
    </div>
  );
}
