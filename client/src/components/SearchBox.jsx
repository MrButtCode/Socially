import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import useDebounce from '../hooks/useDebounce';
import Avatar from './Avatar';

export default function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();
  const term = useDebounce(query.trim(), 300);

  useEffect(() => {
    if (!term || term.startsWith('#')) {
      setResults([]);
      setSearched(false);
      return undefined;
    }
    let active = true;
    api.get('/users/search', { params: { q: term } })
      .then(({ data }) => { if (active) { setResults(data.users); setSearched(true); } })
      .catch(() => { if (active) { setResults([]); setSearched(true); } });
    return () => { active = false; };
  }, [term]);

  useEffect(() => {
    const onClick = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function submit(e) {
    e.preventDefault();
    const value = query.trim();
    if (!value) return;
    setOpen(false);
    navigate(`/explore?q=${encodeURIComponent(value)}`);
  }

  return (
    <form className="search" ref={boxRef} onSubmit={submit} role="search">
      <input
        aria-label="Search people or posts"
        placeholder="Search people or posts..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
      />
      {open && query.trim() && (
        <div className="search-results">
          {results.map((u) => (
            <Link key={u._id} to={`/profile/${u.username}`} className="search-hit" onClick={() => { setOpen(false); setQuery(''); }}>
              <Avatar user={u} size={34} />
              <span><strong>{u.fullName || u.username}</strong><small>@{u.username}</small></span>
            </Link>
          ))}
          {searched && results.length === 0 && !term.startsWith('#') && <div className="search-empty">No people found. Press Enter to search posts.</div>}
          <button type="submit" className="search-all">Search posts for “{query.trim()}”</button>
        </div>
      )}
    </form>
  );
}
