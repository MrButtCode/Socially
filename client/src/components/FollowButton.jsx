import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';

export default function FollowButton({ userId, initialFollowing = false, onChange }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const { data } = following
        ? await api.delete(`/users/${userId}/follow`)
        : await api.post(`/users/${userId}/follow`);
      setFollowing(data.following);
      onChange?.(data);
    } catch (err) {
      toast(err.response?.data?.message || 'Could not update follow. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={`follow${following ? ' following' : ''}`} onClick={toggle} disabled={busy}>
      {following ? 'Following' : 'Follow'}
    </button>
  );
}
