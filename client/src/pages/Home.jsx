import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FEED_PATH } from '../api/posts';
import usePagedList from '../hooks/usePagedList';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import { FeedSkeleton } from '../components/Skeleton';

export default function Home() {
  const { user } = useAuth();
  const { postVersion, openComposer } = useOutletContext();
  // _v changes after a new post, which reloads the feed (the server ignores it).
  const { items, setItems, loading, loadingMore, error, hasMore, loadMore, reload } = usePagedList(
    FEED_PATH,
    'posts',
    { _v: postVersion }
  );
  const firstName = user?.fullName?.split(' ')[0] || user?.username;

  return (
    <>
      <div className="welcome">
        <div>
          <h1>Hi {firstName} ✨</h1>
          <p>Here is what the people you follow are sharing.</p>
        </div>
      </div>

      <div className="composer">
        <div className="composer-top">
          <Avatar user={user} />
          <button className="composer-prompt" onClick={openComposer}>Share a photo or video...</button>
          <button className="primary" onClick={openComposer}>Create</button>
        </div>
      </div>

      {loading && <FeedSkeleton />}

      {error && !loading && (
        <div className="empty">
          <b>We could not load your feed</b>
          {error}
          <div><button className="primary retry" onClick={reload}>Try again</button></div>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="empty">
          <b>Your feed is empty</b>
          Follow people to see their posts here, or share your first post.
          <div className="empty-actions">
            <Link className="primary" to="/explore">Explore posts</Link>
            <button className="secondary" onClick={openComposer}>Create a post</button>
          </div>
        </div>
      )}

      {items.map((post) => (
        <PostCard key={post._id} post={post} onDeleted={(id) => { setItems((prev) => prev.filter((p) => p._id !== id)); reload(); }} />
      ))}

      {hasMore && !loading && (
        <div className="pagination">
          <button className="load-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading...' : 'Load more'}</button>
        </div>
      )}
    </>
  );
}
