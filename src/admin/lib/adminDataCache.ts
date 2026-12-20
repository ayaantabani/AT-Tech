export const ADMIN_DATA_CACHE_TTL_MS = 30_000;

interface CacheEntry {
  data: unknown;
  cachedAt: number;
}

/**
 * Short-lived in-memory cache for admin tab data. It only lives in the current
 * SPA session and is cleared on sign-out so data never crosses users.
 */
const entries = new Map<string, CacheEntry>();

export function getCachedAdminData<T>(key: string, now = Date.now()): T | undefined {
  const entry = entries.get(key);
  if (!entry) return undefined;
  if (now - entry.cachedAt > ADMIN_DATA_CACHE_TTL_MS) {
    entries.delete(key);
    return undefined;
  }
  return entry.data as T;
}

export function setCachedAdminData(key: string, data: unknown, now = Date.now()): void {
  entries.set(key, { data, cachedAt: now });
}

export function deleteCachedAdminData(key: string): void {
  entries.delete(key);
}

export function clearAdminDataCache(): void {
  entries.clear();
}
