import { useCallback, useEffect, useRef, useState } from 'react';

interface Page<T> {
  items: T[];
  hasMore: boolean;
}

export interface PagedList<T> {
  items: T[];
  status: 'loading' | 'ready' | 'error';
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreFailed: boolean;
  loadMore: () => void;
  /** Reload from the first page (keeps showing the old rows meanwhile). */
  refresh: () => void;
}

/**
 * Server-side paged list with "load more". `fetchPage(offset)` must be stable per query: change
 * `queryKey` (search text, filter) to start again from the first page. Out-of-date responses
 * (an older search finishing late) are ignored.
 */
export function usePagedList<T>(
  fetchPage: (offset: number) => Promise<Page<T>>,
  queryKey: string,
): PagedList<T> {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<PagedList<T>['status']>('loading');
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const latest = useRef(0);
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;

  const load = useCallback(async (showSpinner: boolean) => {
    const id = ++latest.current;
    if (showSpinner) {
      setStatus('loading');
    }
    try {
      const page = await fetchRef.current(0);
      if (id !== latest.current) {
        return;
      }
      setItems(page.items);
      setHasMore(page.hasMore);
      setLoadMoreFailed(false);
      setStatus('ready');
    } catch {
      if (id === latest.current) {
        setStatus('error');
      }
    }
  }, []);

  // A new query starts from the first page with a spinner.
  useEffect(() => {
    load(true);
  }, [queryKey, load]);
  // Ignore anything still in flight after unmount.
  useEffect(() => {
    const ref = latest;
    return () => {
      ref.current++;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || status !== 'ready') {
      return;
    }
    const id = latest.current;
    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await fetchRef.current(items.length);
      if (id !== latest.current) {
        return;
      }
      setItems(prev => [...prev, ...page.items]);
      setHasMore(page.hasMore);
    } catch {
      if (id === latest.current) {
        setLoadMoreFailed(true);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, status, items.length]);

  const refresh = useCallback(() => {
    load(false);
  }, [load]);

  return {
    items,
    status,
    hasMore,
    loadingMore,
    loadMoreFailed,
    loadMore,
    refresh,
  };
}
