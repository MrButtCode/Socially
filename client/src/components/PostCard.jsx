import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePost, updatePost } from '../api/posts';
import { setBookmark } from '../lib/bookmarks';
import ReportButton from './ReportButton';
import BookmarkButton from './BookmarkButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, timeAgo } from '../lib/format';
import Avatar from './Avatar';
import Caption from './Caption';
import CommentSection from './CommentSection';
import ConfirmDialog from './ConfirmDialog';
import LikeButton from './LikeButton';
import Modal from './Modal';

function EditPostModal({ post, onClose, onSaved }) {
  const toast = useToast();
  const [caption, setCaption] = useState(post.caption || '');
  const [category, setCategory] = useState(post.category);
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updatePost(post._id, { caption, category });
      onSaved(data.post);
      toast('Post updated');
      onClose();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save your changes.');
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit post" onClose={onClose} busy={saving}>
      <form onSubmit={save}>
        <label className="field-label" htmlFor="edit-caption">Caption</label>
        <textarea id="edit-caption" value={caption} maxLength={500} onChange={(e) => setCaption(e.target.value)} />
        <label className="field-label" htmlFor="edit-category">Category</label>
        <select id="edit-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function PostCard({ post: initialPost, onDeleted, startOpen = false }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [post, setPost] = useState(initialPost);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showComments, setShowComments] = useState(startOpen);

  const isMine = !!me && String(post.user?._id) === String(me.id || me._id);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    const outside = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false); };
    const key = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); };
  }, [menuOpen]);
  const isVideo = post.mediaType === 'video';

  async function doDelete() {
    setDeleting(true);
    try {
      await deletePost(post._id);
      try { setBookmark(me.id || me._id, post._id, false); } catch { /* Storage may be unavailable. */ }
      toast('Post deleted');
      onDeleted?.(post._id);
    } catch (err) {
      toast(err.response?.data?.message || 'Could not delete the post.');
      setDeleting(false);
      setConfirming(false);
    }
  }

  const changeCommentCount = (delta) =>
    setPost((p) => ({ ...p, commentsCount: Math.max(0, (p.commentsCount || 0) + delta) }));

  return (
    <article className="post">
      <div className="post-head">
        <Link to={`/profile/${post.user?.username}`}><Avatar user={post.user} /></Link>
        <div className="meta">
          <Link to={`/profile/${post.user?.username}`}><strong>{post.user?.fullName || post.user?.username}</strong></Link>
          <div className="handle">@{post.user?.username} · {timeAgo(post.createdAt)}</div>
        </div>
        {isMine && (
          <div className="post-menu-wrap" ref={menuRef}>
            <button className="more" onClick={() => setMenuOpen((o) => !o)} aria-label="Post options" aria-expanded={menuOpen}>⋯</button>
            {menuOpen && (
              <div className="post-menu">
                <button onClick={() => { setMenuOpen(false); setEditing(true); }}>Edit</button>
                <button className="danger" onClick={() => { setMenuOpen(false); setConfirming(true); }}>Delete</button>
              </div>
            )}
          </div>
        )}
      </div>

      {isVideo ? (
        <video className="post-video" src={post.mediaUrl} poster={post.thumbnail} controls playsInline preload="metadata" />
      ) : (
        <img className="post-image" src={post.mediaUrl} alt={post.caption || 'Post image'} loading="lazy" />
      )}

      <div className="post-actions">
        <LikeButton post={post} setPost={setPost} />
        <button className="action" onClick={() => setShowComments((s) => !s)} aria-expanded={showComments} aria-label="Comments">
          💬<span>{post.commentsCount}</span>
        </button>
        <BookmarkButton postId={post._id} />
        {!isMine && <ReportButton targetType="post" targetId={post._id} />}
        <Link className="post-category" to={`/explore?category=${post.category}`}>{post.category}</Link>
      </div>

      {post.caption && (
        <div className="post-text">
          <b>{post.user?.username}</b> <Caption text={post.caption} />
        </div>
      )}

      {showComments && (
        <CommentSection postId={post._id} postOwnerId={post.user?._id} onCountChange={changeCommentCount} />
      )}

      {editing && <EditPostModal post={post} onClose={() => setEditing(false)} onSaved={setPost} />}
      {confirming && (
        <ConfirmDialog
          title="Delete this post?"
          message="The post, its likes and its comments will be removed permanently."
          busy={deleting}
          onConfirm={doDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </article>
  );
}
