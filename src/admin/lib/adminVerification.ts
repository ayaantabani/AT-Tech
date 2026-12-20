const STORAGE_KEY = 'at-tech:admin-verified';

interface VerifiedRecord {
  userId: string;
  verifiedAt: number;
}

/**
 * Remembers a successful /api/admin/me check for this browser session only.
 * The record is bound to the signed-in user id and is cleared on sign-out, so
 * it can never authorize a different account or a later session.
 */
export function isAdminVerificationCached(userId: string): boolean {
  if (!userId) return false;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<VerifiedRecord> | null;
    return parsed?.userId === userId && typeof parsed.verifiedAt === 'number';
  } catch {
    return false;
  }
}

export function cacheAdminVerification(userId: string): void {
  if (!userId) return;
  try {
    const record: VerifiedRecord = { userId, verifiedAt: Date.now() };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* Storage can be unavailable; the API check just runs again. */
  }
}

export function clearAdminVerification(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Ignore unavailable storage. */
  }
}
