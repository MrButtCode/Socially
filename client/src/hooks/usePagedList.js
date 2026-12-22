import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api';

const empty = (identity) => ({ identity, items: [], page: 0, hasMore: false, loading: true, loadingMore: false, error: '' });

export default function usePagedList(path, key, params = {}) {
  const paramsKey = JSON.stringify(params);
  const identity = JSON.stringify([path, key, paramsKey]);
  const [state, setState] = useState(() => empty(identity));
  const controller = useRef(null);
  const current = state.identity === identity ? state : empty(identity);

  const fetchPage = useCallback(async (page, replace) => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const { data } = await api.get(path, { params: { ...JSON.parse(paramsKey), page }, signal: request.signal });
      if (request.signal.aborted) return;
      setState((previous) => {
        const combined = replace || previous.identity !== identity ? data[key] : [...previous.items, ...data[key]];
        const items = [...new Map(combined.map((item) => [item._id || item.id, item])).values()];
        return { identity, items, page, hasMore: Boolean(data.hasMore), loading: false, loadingMore: false, error: '' };
      });
    } catch (err) {
      if (request.signal.aborted) return;
      setState((previous) => ({
        ...(previous.identity === identity ? previous : empty(identity)),
        loading: false, loadingMore: false,
        error: err.response?.data?.message || 'Could not load this. Check your connection and try again.',
      }));
    } finally {
      if (controller.current === request) controller.current = null;
    }
  }, [path, key, paramsKey, identity]);

  useEffect(() => {
    fetchPage(1, true);
    return () => controller.current?.abort();
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (controller.current || state.identity !== identity || !state.hasMore || state.loading || state.loadingMore) return;
    setState((previous) => ({ ...previous, loadingMore: true, error: '' }));
    fetchPage(state.page + 1, false);
  }, [state, identity, fetchPage]);

  const reload = useCallback(() => {
    setState(empty(identity));
    fetchPage(1, true);
  }, [identity, fetchPage]);

  const setItems = useCallback((update) => {
    setState((previous) => previous.identity === identity
      ? { ...previous, items: typeof update === 'function' ? update(previous.items) : update }
      : previous);
  }, [identity]);

  return { ...current, setItems, loadMore, reload };
}
