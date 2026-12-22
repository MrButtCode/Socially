import api from '../api';
import { useToast } from '../context/ToastContext';

// Optimistic like: the UI updates instantly, and is rolled back if the request fails.
export default function LikeButton({ post, setPost, className = 'action' }) {
  const toast = useToast();

  async function toggle() {
    const previous = post;
    const liked = !post.likedByMe;
    setPost({ ...post, likedByMe: liked, likesCount: Math.max(0, post.likesCount + (liked ? 1 : -1)) });
    try {
      const { data } = liked
        ? await api.post(`/posts/${post._id}/like`)
        : await api.delete(`/posts/${post._id}/like`);
      setPost((p) => ({ ...p, likedByMe: data.liked, likesCount: data.likesCount }));
    } catch {
      setPost(previous);
      toast('Could not update your like. Try again.');
    }
  }

  return (
    <button
      className={`${className}${post.likedByMe ? ' liked' : ''}`}
      onClick={toggle}
      aria-pressed={post.likedByMe}
      aria-label={post.likedByMe ? 'Unlike' : 'Like'}
    >
      {post.likedByMe ? '♥' : '♡'}
      <span>{post.likesCount}</span>
    </button>
  );
}
