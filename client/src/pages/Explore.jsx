import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import usePagedList from '../hooks/usePagedList';
import { CATEGORIES } from '../lib/format';
import PostTile from '../components/PostTile';

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const type = params.get('type') || '';
  const [input, setInput] = useState(q);

  useEffect(() => setInput(q), [q]);

  const query = {};
  if (q) query.q = q;
  if (category) query.category = category;
  if (type) query.type = type;

  const { items, loading, loadingMore, error, hasMore, loadMore, reload } = usePagedList('/posts/explore', 'posts', query);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  }

  function submit(e) {
    e.preventDefault();
    setFilter('q', input.trim());
  }

  const types = [['', 'All'], ['image', 'Photos'], ['video', 'Videos']];

  return (
    <>
      <div className="welcome"><div><h1>Explore</h1><p>Discover posts and creators you do not follow yet.</p></div></div>

      <form className="explore-search" onSubmit={submit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search captions or #hashtags" aria-label="Search posts" />
        <button className="primary" type="submit">Search</button>
        {q && <button type="button" className="secondary" onClick={() => setFilter('q', '')}>Clear</button>}
      </form>

      <div className="chips" role="group" aria-label="Categories">
        <button className={`chip${!category ? ' active' : ''}`} onClick={() => setFilter('category', '')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip${category === c ? ' active' : ''}`} onClick={() => setFilter('category', c)}>{c}</button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Media type">
        {types.map(([value, label]) => (
          <button key={label} className={`chip${type === value ? ' active' : ''}`} onClick={() => setFilter('type', value)}>{label}</button>
        ))}
      </div>

      {loading && <div className="masonry">{[220, 160, 260, 190, 240, 170].map((h, i) => <div key={i} className="tile skeleton" style={{ height: h }} />)}</div>}

      {error && !loading && (
        <div className="empty"><b>We could not load posts</b>{error}<div><button className="primary retry" onClick={reload}>Try again</button></div></div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="empty"><b>No posts found</b>Try another category, or search for a different word or #hashtag.</div>
      )}

      <div className="masonry">{items.map((post) => <PostTile key={post._id} post={post} />)}</div>

      {hasMore && (
        <div className="pagination">
          <button className="load-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading...' : 'Load more'}</button>
        </div>
      )}
    </>
  );
}
