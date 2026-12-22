import { Link } from 'react-router-dom';
import usePagedList from '../hooks/usePagedList';
import Avatar from './Avatar';
import Modal from './Modal';

export default function UserListModal({ title, path, onClose }) {
  const { items, loading, loadingMore, error, hasMore, loadMore } = usePagedList(path, 'users');
  return (
    <Modal title={title} onClose={onClose}>
      {loading && <p className="comments-note">Loading...</p>}
      {error && <p className="comments-note">{error}</p>}
      {!loading && !error && items.length === 0 && <p className="comments-note">Nobody here yet.</p>}
      <div className="user-list">
        {items.map((u) => (
          <Link key={u._id} to={`/profile/${u.username}`} className="user-row" onClick={onClose}>
            <Avatar user={u} size={40} />
            <span><strong>{u.fullName || u.username}</strong><small>@{u.username}</small></span>
          </Link>
        ))}
      </div>
      {hasMore && <button className="load-more small" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading...' : 'Load more'}</button>}
      <div className="modal-actions"><button className="secondary" onClick={onClose}>Close</button></div>
    </Modal>
  );
}
