import { useState } from 'react';

export default function Avatar({ user, size = 38 }) {
  const name = user?.fullName || user?.username || '?';
  const [failedUrl, setFailedUrl] = useState(null);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (user?.profilePicture && failedUrl !== user.profilePicture) {
    return <img className="av" style={style} src={user.profilePicture} alt="" onError={() => setFailedUrl(user.profilePicture)} />;
  }
  return <span className="av av-initials" style={style} aria-hidden="true">{name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'}</span>;
}
