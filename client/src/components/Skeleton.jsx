export function PostSkeleton() {
  return (
    <div className="post post-skeleton" aria-hidden="true">
      <div className="skeleton-row">
        <div className="skeleton skeleton-circle" />
        <div className="skeleton-lines"><div className="skeleton" style={{ width: '38%', height: 12 }} /><div className="skeleton" style={{ width: '24%', height: 10, marginTop: 8 }} /></div>
      </div>
      <div className="skeleton" style={{ height: 260, borderRadius: 0 }} />
      <div className="skeleton-row"><div className="skeleton" style={{ width: '60%', height: 12 }} /></div>
    </div>
  );
}

export function FeedSkeleton({ count = 2 }) {
  return Array.from({ length: count }, (_, i) => <PostSkeleton key={i} />);
}
