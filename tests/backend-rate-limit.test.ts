import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimits } from '../api/_lib/rate-limit';

describe('in-memory rate limiter', () => {
  beforeEach(() => resetRateLimits());

  it('allows requests up to the limit and blocks the next one', () => {
    const now = 1_000_000;
    expect(checkRateLimit('key', 2, 60_000, now).allowed).toBe(true);
    expect(checkRateLimit('key', 2, 60_000, now + 1).allowed).toBe(true);

    const blocked = checkRateLimit('key', 2, 60_000, now + 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);
  });

  it('keeps separate buckets per key', () => {
    expect(checkRateLimit('a', 1, 60_000).allowed).toBe(true);
    expect(checkRateLimit('b', 1, 60_000).allowed).toBe(true);
    expect(checkRateLimit('a', 1, 60_000).allowed).toBe(false);
  });

  it('resets after the window expires', () => {
    const now = 2_000_000;
    expect(checkRateLimit('key', 1, 10_000, now).allowed).toBe(true);
    expect(checkRateLimit('key', 1, 10_000, now + 10_001).allowed).toBe(true);
  });
});
