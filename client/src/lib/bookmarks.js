// The API does not expose saved posts yet. Store IDs locally per account.
// A future Saved page can import readBookmarks() until a server endpoint exists.
const EVENT = 'socially:bookmarks';
const key = (userId) => `socially_bookmarks:${userId}`;
export function readBookmarks(userId) {
  if (!userId) return [];
  try {
    const value = JSON.parse(localStorage.getItem(key(userId)) || '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch { return []; }
}
export function setBookmark(userId, postId, saved) {
  if (!userId) throw new Error('Sign in to bookmark posts.');
  const ids = new Set(readBookmarks(userId));
  if (saved) ids.add(postId); else ids.delete(postId);
  localStorage.setItem(key(userId), JSON.stringify([...ids]));
  window.dispatchEvent(new Event(EVENT));
}
export function subscribeBookmarks(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
