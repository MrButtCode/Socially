import { useEffect, useState } from 'react';
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import usePagedList from '../hooks/usePagedList';
import Avatar from '../components/Avatar';
import FollowButton from '../components/FollowButton';
import Modal from '../components/Modal';
import PostTile from '../components/PostTile';
import UserListModal from '../components/UserListModal';

function EditProfileModal({ profile, onClose, onSaved }) {
  const toast = useToast();
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put('/users/me', { fullName, bio });
      onSaved(data.user);
      toast('Profile updated');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your profile.');
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form onSubmit={save}>
        <label className="field-label" htmlFor="ep-name">Name</label>
        <input id="ep-name" value={fullName} maxLength={60} onChange={(e) => setFullName(e.target.value)} />
        <label className="field-label" htmlFor="ep-bio">Bio</label>
        <textarea id="ep-bio" value={bio} maxLength={160} onChange={(e) => setBio(e.target.value)} />
        <div className="char-count">{bio.length}/160</div>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}

function ProfileView({ username }) {
  const { setUser } = useAuth();
  const { postVersion } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState(null); // 'followers' | 'following' | null

  useEffect(() => {
    let active = true;
    api.get(`/users/${username}`)
      .then(({ data }) => { if (active) setProfile(data.user); })
      .catch((err) => {
        if (active) setError(err.response?.status === 404 ? 'We could not find that user.' : 'Could not load this profile. Try again.');
      });
    return () => { active = false; };
  }, [username, postVersion]);

  const posts = usePagedList(`/users/${username}/posts`, 'posts', { _v: postVersion });

  if (error) return <div className="empty"><b>{error}</b></div>;
  if (!profile) return <div className="empty">Loading profile...</div>;

  function saved(user) {
    setProfile((p) => ({ ...p, fullName: user.fullName, bio: user.bio }));
    setUser((u) => ({ ...u, fullName: user.fullName, bio: user.bio }));
  }

  return (
    <div className="profile-page">
      <div className="profile-cover" />
      <div className="profile-card">
        <div className="profile-top">
          <div className="profile-avatar"><Avatar user={profile} size={86} /></div>
          <div className="profile-action">
            {profile.isMe ? (
              <button className="secondary" onClick={() => setEditing(true)}>Edit profile</button>
            ) : (
              <>
              <Link className="secondary" to={`/messages?to=${profile.username}`}>Message</Link>
              <FollowButton
                userId={profile.id}
                initialFollowing={profile.isFollowing}
                onChange={(d) => setProfile((p) => ({ ...p, isFollowing: d.following, followersCount: d.followersCount }))}
              />
              </>
            )}
          </div>
        </div>
        <h1 className="profile-name">{profile.fullName || profile.username}</h1>
        <div className="profile-handle">@{profile.username}</div>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        <div className="profile-stats">
          <div><b>{profile.postsCount}</b><small>Posts</small></div>
          <button className="stat-btn" onClick={() => setList('followers')}><b>{profile.followersCount}</b><small>Followers</small></button>
          <button className="stat-btn" onClick={() => setList('following')}><b>{profile.followingCount}</b><small>Following</small></button>
        </div>
      </div>

      {posts.loading && <p className="comments-note">Loading posts...</p>}
      {posts.error && !posts.loading && (
        <div className="empty"><b>We could not load posts</b>{posts.error}<div><button className="primary retry" onClick={posts.reload}>Try again</button></div></div>
      )}
      {!posts.loading && !posts.error && posts.items.length === 0 && (
        <div className="empty"><b>No posts yet</b>{profile.isMe ? 'Share your first photo or video with the Create button.' : 'This user has not posted anything yet.'}</div>
      )}
      <div className="post-grid">{posts.items.map((p) => <PostTile key={p._id} post={p} />)}</div>
      {posts.hasMore && (
        <div className="pagination">
          <button className="load-more" onClick={posts.loadMore} disabled={posts.loadingMore}>{posts.loadingMore ? 'Loading...' : 'Load more'}</button>
        </div>
      )}

      {editing && <EditProfileModal profile={profile} onClose={() => setEditing(false)} onSaved={saved} />}
      {list && (
        <UserListModal
          title={list === 'followers' ? 'Followers' : 'Following'}
          path={`/users/${profile.id}/${list}`}
          onClose={() => setList(null)}
        />
      )}
    </div>
  );
}

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  if (!username) return <Navigate to={`/profile/${user?.username}`} replace />;
  return <ProfileView key={username} username={username} />;
}
