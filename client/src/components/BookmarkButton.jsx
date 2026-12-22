import { useSyncExternalStore } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { readBookmarks, setBookmark, subscribeBookmarks } from '../lib/bookmarks';

export default function BookmarkButton({ postId }) {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id || user?._id;
  const saved = useSyncExternalStore(subscribeBookmarks, () => readBookmarks(userId).includes(postId));
  function toggle() {
    try {
      setBookmark(userId, postId, !saved);
      toast(saved ? 'Bookmark removed.' : 'Bookmarked on this device.');
    } catch { toast('Could not update bookmark.'); }
  }
  return <button className={`action bookmark${saved ? ' bookmarked' : ''}`} type="button" aria-pressed={saved}
    aria-label={saved ? 'Remove bookmark' : 'Bookmark post'} title={saved ? 'Remove bookmark' : 'Bookmark post'} onClick={toggle}>
    <svg width="23" height="23" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z" /></svg>
  </button>;
}
