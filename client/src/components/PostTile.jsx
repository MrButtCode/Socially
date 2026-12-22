import { Link } from 'react-router-dom';
import { formatDuration } from '../lib/format';

// A square or masonry thumbnail used on Explore and Profile grids.
export default function PostTile({ post }) {
  const isVideo = post.mediaType === 'video';
  const src = isVideo ? post.thumbnail : post.mediaUrl;
  return (
    <Link to={`/post/${post._id}`} className="tile" aria-label={post.caption || 'Open post'}>
      <img src={src} alt={post.caption || ''} loading="lazy" />
      {isVideo && <span className="tile-badge">▶ {formatDuration(post.duration)}</span>}
      <span className="tile-overlay"><span>♥ {post.likesCount}</span><span>💬 {post.commentsCount}</span></span>
    </Link>
  );
}
