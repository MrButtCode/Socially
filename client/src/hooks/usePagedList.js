import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api';

/**
 * Loads a paginated list from the API ({ [key]: [], page, hasMore }).
 * Reloads from page 1 whenever path, key or params change.
 */
export default function usePagedList(path, key, params = {}) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const paramsKey = JSON.stringify(params);

  const fetchPage = useCallback(
    async (pageNumber, replace) => {
      const id = ++requestId.current;
      try {
        const { data } = await api.get(path, { params: { ...JSON.parse(paramsKey), page: pageNumber } });
        if (id !== requestId.current) return;
        setItems((prev) => (replace ? data[key] : [...prev, ...data[key]]));
        setPage(pageNumber);
        setHasMore(Boolean(data.hasMore));
        setError('');
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err.response?.data?.message || 'Could not load this. Check your connection and try again.');
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [path, key, paramsKey]
  );

  useEffect(() => {
    setLoading(true);
    setItems([]);
    fetchPage(1, true);
  }, [fetchPage]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchPage(page + 1, false);
  };
  const reload = () => {
    setLoading(true);
    fetchPage(1, true);
  };

  return { items, setItems, loading, loadingMore, error, hasMore, loadMore, reload };
}
