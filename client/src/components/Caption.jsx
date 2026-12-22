import { Link } from 'react-router-dom';

// Renders caption text and turns #hashtags into links to Explore.
export default function Caption({ text = '' }) {
  const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^#[a-zA-Z0-9_]+$/.test(part) ? (
          <Link key={i} className="hashtag" to={`/explore?q=${encodeURIComponent(part)}`}>{part}</Link>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
