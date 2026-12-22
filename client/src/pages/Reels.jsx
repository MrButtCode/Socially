import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api from '../api';
import { REELS_PATH } from '../api/posts';
import { useAuth } from '../context/AuthContext';
import usePagedList from '../hooks/usePagedList';
import Avatar from '../components/Avatar';
import Caption from '../components/Caption';
import CommentSection from '../components/CommentSection';
import FollowButton from '../components/FollowButton';
import LikeButton from '../components/LikeButton';
import Modal from '../components/Modal';
import { FeedSkeleton } from '../components/Skeleton';

function ReelFollow({ user }) {
  const { user: me } = useAuth();
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    if (!user?.username || String(user._id) === String(me?.id || me?._id)) return;
    const controller = new AbortController();
    api.get(`/users/${encodeURIComponent(user.username)}`, { signal: controller.signal })
      .then(({ data }) => setProfile(data.user)).catch(() => {});
    return () => controller.abort();
  }, [user?.username, user?._id, me?.id, me?._id]);
  return profile && !profile.isMe ? <FollowButton userId={profile.id} initialFollowing={profile.isFollowing} /> : null;
}

function Reel({ post: initialPost, rootRef, active, onVisible, muted, toggleMute }) {
  const [post, setPost] = useState(initialPost);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [paused, setPaused] = useState(true);
  const [mediaError, setMediaError] = useState(false);
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  useEffect(() => {
    const target = wrapRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      onVisible(initialPost._id, entry.isIntersecting && entry.intersectionRatio >= 0.6);
    }, { root: rootRef.current, threshold: [0, 0.6, 1] });
    observer.observe(target);
    return () => observer.disconnect();
  }, [initialPost._id, rootRef, onVisible]);

  useEffect(() => {
    const video = videoRef.current;
    function sync() {
      if (active && !commentsOpen && !document.hidden) video.play().catch(() => {});
      else video.pause();
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => { document.removeEventListener('visibilitychange', sync); video.pause(); };
  }, [active, commentsOpen]);

  function togglePlay() {
    const video = videoRef.current;
    if (video.paused && active) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <section className="reel" ref={wrapRef} aria-label={`Reel by ${post.user?.username || 'user'}`}>
      <video ref={videoRef} src={post.mediaUrl} poster={post.thumbnail || undefined} muted={muted} loop playsInline preload="metadata"
        onClick={togglePlay} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onError={() => setMediaError(true)} />
      {mediaError ? <div className="reel-media-error">This video could not be loaded.</div> :
        <button className={`reel-play${paused ? ' is-paused' : ''}`} onClick={togglePlay}
          aria-label={paused ? 'Play reel' : 'Pause reel'}>{paused ? '▶︎' : '❚❚'}</button>}
      <div className="reel-side">
        <LikeButton post={post} setPost={setPost} className="reel-action" />
        <button className="reel-action" onClick={() => setCommentsOpen(true)} aria-label="Comments">💬<span>{post.commentsCount || 0}</span></button>
        <button className="reel-action" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
      </div>
      <div className="reel-info">
        <div className="reel-author"><Link to={`/profile/${post.user?.username}`} className="reel-user"><Avatar user={post.user} size={30} /><b>@{post.user?.username}</b></Link>{active && <ReelFollow user={post.user} />}</div>
        {post.caption && <p><Caption text={post.caption} /></p>}
      </div>
      {commentsOpen && <Modal title="Comments" onClose={() => setCommentsOpen(false)}>
        <CommentSection postId={post._id} postOwnerId={post.user?._id} onCountChange={(d) => setPost((p) => ({ ...p, commentsCount: Math.max(0, (p.commentsCount || 0) + d) }))} />
      </Modal>}
    </section>
  );
}

export default function Reels() {
  const { postVersion, openComposer } = useOutletContext();
  const { items, loading, loadingMore, error, hasMore, loadMore, reload } = usePagedList(REELS_PATH, 'posts', { _v: postVersion });
  const [activeId, setActiveId] = useState(null);
  const [muted, setMuted] = useState(true);
  const onVisible = useCallback((id, visible) => setActiveId((current) => visible ? id : current === id ? null : current), []);
  const rootRef = useRef(null);
  const moreRef = useRef(null);
  useEffect(() => {
    if (!hasMore || loadingMore || error || !moreRef.current || !rootRef.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) loadMore(); }, { root: rootRef.current, rootMargin: '160px' });
    observer.observe(moreRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, error, loadMore]);

  if (loading) return <FeedSkeleton count={1} />;
  if (error && !items.length) return <div className="empty"><b>We could not load reels</b>{error}<div><button className="primary retry" onClick={reload}>Try again</button></div></div>;
  if (!items.length) return <div className="empty"><b>No reels yet</b>Upload a short video (up to 90 seconds).<div><button className="primary retry" onClick={openComposer}>Create a reel</button></div></div>;
  return (
    <div className="reels" ref={rootRef} tabIndex={0} aria-label="Reels feed">
      {items.map((post) => <Reel key={post._id} post={post} rootRef={rootRef} active={post._id === activeId} onVisible={onVisible} muted={muted} toggleMute={() => setMuted((m) => !m)} />)}
      {hasMore && <div ref={moreRef} className="reel-load-more">{error && <p>{error}</p>}<button className="primary" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading...' : 'Load more reels'}</button></div>}
    </div>
  );
}
