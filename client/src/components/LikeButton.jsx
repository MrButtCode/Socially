import { useRef, useState } from 'react';
import { updateLike } from '../api/posts';
import { useToast } from '../context/ToastContext';

export default function LikeButton({ post, setPost, className = 'action' }) {
  const toast = useToast();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    const liked = !post.likedByMe;
    const previous = { likedByMe: post.likedByMe, likesCount: post.likesCount };
    setPost((p) => ({ ...p, likedByMe: liked, likesCount: Math.max(0, (p.likesCount || 0) + (liked ? 1 : -1)) }));
    try {
      const { data } = await updateLike(post._id, liked);
      setPost((p) => ({ ...p, likedByMe: data.liked, likesCount: data.likesCount }));
    } catch {
      setPost((p) => ({ ...p, ...previous }));
      toast('Could not update your like. Try again.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return <button type="button" className={`${className}${post.likedByMe ? ' liked' : ''}`} onClick={toggle}
    disabled={busy} aria-pressed={!!post.likedByMe} aria-label={post.likedByMe ? 'Unlike' : 'Like'}>
    {post.likedByMe ? '♥' : '♡'}<span>{post.likesCount || 0}</span>
  </button>;
}
