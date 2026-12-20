import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from './api';
import {
  clearAdminDataCache,
  deleteCachedAdminData,
  getCachedAdminData,
  setCachedAdminData,
} from './adminDataCache';

export { clearAdminDataCache };

export type AdminDataState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; message: string };

/**
 * Small data hook for admin API calls. `path` changes (filters, page) trigger
 * a reload; `reload()` refreshes after a mutation.
 *
 * Responses are cached for 30 seconds in memory (per SPA session) and
 * superseded requests are aborted.
 */
export function useAdminData<T>(path: string | null): {
  state: AdminDataState<T>;
  reload: () => void;
} {
  const [result, setResult] = useState<{
    path: string;
    version: number;
    state: AdminDataState<T>;
  } | null>(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    if (path) deleteCachedAdminData(path);
    setVersion((value) => value + 1);
  }, [path]);

  useEffect(() => {
    if (!path) return;
    let active = true;
    const controller = new AbortController();

    const cached = getCachedAdminData<T>(path);
    if (cached !== undefined) {
      // Settle the cached value asynchronously to avoid a synchronous
      // cascading render inside the effect.
      void Promise.resolve().then(() => {
        if (active) setResult({ path, version, state: { status: 'ready', data: cached } });
      });
      return () => {
        active = false;
      };
    }

    adminFetch<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setCachedAdminData(path, data);
        setResult({ path, version, state: { status: 'ready', data } });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        setResult({
          path,
          version,
          state: {
            status: 'error',
            message: error instanceof Error ? error.message : 'The request failed.',
          },
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [path, version]);

  // While a new request is in flight, render a loading state without setting
  // state synchronously inside the effect.
  const isCurrent = result !== null && result.path === path && result.version === version;

  return {
    state: isCurrent ? result.state : { status: 'loading' },
    reload,
  };
}
