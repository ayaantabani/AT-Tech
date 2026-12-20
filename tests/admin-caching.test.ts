import { beforeEach, describe, expect, it } from 'vitest';
import {
  cacheAdminVerification,
  clearAdminVerification,
  isAdminVerificationCached,
} from '../src/admin/lib/adminVerification';
import {
  ADMIN_DATA_CACHE_TTL_MS,
  clearAdminDataCache,
  deleteCachedAdminData,
  getCachedAdminData,
  setCachedAdminData,
} from '../src/admin/lib/adminDataCache';

beforeEach(() => {
  sessionStorage.clear();
  clearAdminDataCache();
});

describe('admin verification cache', () => {
  it('remembers a verified user for the session', () => {
    expect(isAdminVerificationCached('user-1')).toBe(false);

    cacheAdminVerification('user-1');

    expect(isAdminVerificationCached('user-1')).toBe(true);
  });

  it('never authorizes a different user', () => {
    cacheAdminVerification('user-1');

    expect(isAdminVerificationCached('user-2')).toBe(false);
    expect(isAdminVerificationCached('')).toBe(false);
  });

  it('ignores malformed stored data', () => {
    sessionStorage.setItem('at-tech:admin-verified', 'not-json');
    expect(isAdminVerificationCached('user-1')).toBe(false);
  });

  it('is cleared on sign out', () => {
    cacheAdminVerification('user-1');
    clearAdminVerification();

    expect(isAdminVerificationCached('user-1')).toBe(false);
    expect(sessionStorage.getItem('at-tech:admin-verified')).toBeNull();
  });
});

describe('admin data cache', () => {
  it('serves fresh entries for 30 seconds and then expires', () => {
    setCachedAdminData('/api/admin/messages', { total: 2 }, 1_000);

    expect(getCachedAdminData('/api/admin/messages', 1_000 + ADMIN_DATA_CACHE_TTL_MS)).toEqual({
      total: 2,
    });
    expect(
      getCachedAdminData('/api/admin/messages', 1_000 + ADMIN_DATA_CACHE_TTL_MS + 1),
    ).toBeUndefined();
  });

  it('keeps entries by key and allows one to be invalidated', () => {
    setCachedAdminData('/a', { value: 'a' });
    setCachedAdminData('/b', { value: 'b' });

    deleteCachedAdminData('/a');

    expect(getCachedAdminData('/a')).toBeUndefined();
    expect(getCachedAdminData('/b')).toEqual({ value: 'b' });
  });

  it('is cleared between authenticated sessions', () => {
    setCachedAdminData('/api/admin/stats', { downloads: 1 });

    clearAdminDataCache();

    expect(getCachedAdminData('/api/admin/stats')).toBeUndefined();
  });
});
