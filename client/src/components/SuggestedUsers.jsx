import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Avatar from './Avatar';
import FollowButton from './FollowButton';

export default function SuggestedUsers() {
  const [users, setUsers] = useState(null);

  useEffect(() => {
    let active = true;
    api.get('/users/suggestions')
      .then(({ data }) => { if (active) setUsers(data.users); })
      .catch(() => { if (active) setUsers([]); });
    return () => { active = false; };
  }, []);

  if (users && users.length === 0) return null;

  return (
    <div className="panel">
      <h3 className="panel-title">Suggested for you</h3>
      {!users && <p className="comments-note">Loading...</p>}
      {users?.map((u) => (
        <div className="suggestion" key={u._id}>
          <Avatar user={u} size={36} />
          <div className="info">
            <Link to={`/profile/${u.username}`}><strong>{u.fullName || u.username}</strong></Link>
            <small>@{u.username}</small>
          </div>
          <FollowButton userId={u._id} />
        </div>
      ))}
    </div>
  );
}
