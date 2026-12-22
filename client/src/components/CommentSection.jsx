import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import usePagedList from '../hooks/usePagedList';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { timeAgo } from '../lib/format';
import Avatar from './Avatar';
import ConfirmDialog from './ConfirmDialog';

export default function CommentSection({ postId, postOwnerId, onCountChange }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const { items, setItems, loading, loadingMore, error, hasMore, loadMore } = usePagedList(
    `/posts/${postId}/comments`,
    'comments'
  );
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { text: value });
      setItems((prev) => [data.comment, ...prev]);
      setText('');
      onCountChange?.(1);
    } catch (err) {
      toast(err.response?.data?.message || 'Could not add your comment. Try again.');
    } finally {
      setSending(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.delete(`/comments/${toDelete._id}`);
      setItems((prev) => prev.filter((c) => c._id !== toDelete._id));
      onCountChange?.(-1);
      setToDelete(null);
    } catch (err) {
      toast(err.response?.data?.message || 'Could not delete the comment.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="comments">
      <form className="comment-box" onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          placeholder="Add a comment..."
          aria-label="Add a comment"
        />
        <button type="submit" disabled={!text.trim() || sending}>{sending ? 'Posting...' : 'Post'}</button>
      </form>

      {loading && <p className="comments-note">Loading comments...</p>}
      {error && <p className="comments-note">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="comments-note">No comments yet. Start the conversation.</p>}

      {items.map((c) => {
        const canDelete = c.user?._id === me?.id || postOwnerId === me?.id;
        return (
          <div className="comment" key={c._id}>
            <Avatar user={c.user} size={30} />
            <div className="comment-body">
              <Link to={`/profile/${c.user?.username}`}><b>{c.user?.username}</b></Link> {c.text}
              <small>{timeAgo(c.createdAt)}</small>
            </div>
            {canDelete && (
              <button className="comment-del" onClick={() => setToDelete(c)} aria-label="Delete comment">×</button>
            )}
          </div>
        );
      })}

      {hasMore && (
        <button className="load-more small" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading...' : 'Load more comments'}
        </button>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete comment?"
          message="This comment will be removed permanently."
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
