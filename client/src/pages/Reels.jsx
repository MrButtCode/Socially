import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import usePagedList from '../hooks/usePagedList';
import Avatar from '../components/Avatar';
import Caption from '../components/Caption';
import CommentSection from '../components/CommentSection';
import LikeButton from '../components/LikeButton';
import Modal from '../components/Modal';

function Reel({ post: initialPost }) {
  const [post, setPost] = useState(initialPost);
  const [muted, setMuted] = useState(true);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef(null);
  const videoRef = useRef(null);

  // Play the reel that is mostly on screen; pause the others.
  useEffect(() => {
    const video = videoRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(wrapRef.current);
    return () => { observer.disconnect(); video.pause(); };
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {}); else video.pause();
  }

  return (
    <section className="reel" ref={wrapRef}>
      <video
        ref={videoRef}
        src={post.mediaUrl}
        poster={post.thumbnail}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      {paused && <div className="reel-paused" aria-hidden="true">▶</div>}

      <div className="reel-side">
        <LikeButton post={post} setPost={setPost} className="reel-action" />
        <button className="reel-action" onClick={() => setCommentsOpen(true)} aria-label="Comments">💬<span>{post.commentsCount}</span></button>
        <button className="reel-action" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
      </div>

      <div className="reel-info">
        <Link to={`/profile/${post.user?.username}`} className="reel-user">
          <Avatar user={post.user} size={30} /> <b>@{post.user?.username}</b>
        </Link>
        {post.caption && <p><Caption text={post.caption} /></p>}
      </div>

      {commentsOpen && (
        <Modal title="Comments" onClose={() => setCommentsOpen(false)}>
          <CommentSection
            postId={post._id}
            postOwnerId={post.user?._id}
            onCountChange={(d) => setPost((p) => ({ ...p, commentsCount: Math.max(0, p.commentsCount + d) }))}
          />
        </Modal>
      )}
    </section>
  );
}

export default function Reels() {
  const { items, loading, loadingMore, error, hasMore, loadMore, reload } = usePagedList('/posts/reels', 'posts');

  if (loading) return <div className="empty">Loading reels...</div>;
  if (error) return <div className="empty"><b>We could not load reels</b>{error}<div><button className="primary retry" onClick={reload}>Try again</button></div></div>;
  if (items.length === 0) return <div className="empty"><b>No reels yet</b>Upload a short video (up to 90 seconds) with the Create button.</div>;

  return (
    <div className="reels">
      {items.map((post) => <Reel key={post._id} post={post} />)}
      {hasMore && (
        <div className="reel reel-more">
          <button className="primary" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading...' : 'Load more reels'}</button>
        </div>
      )}
    </div>
  );
}
