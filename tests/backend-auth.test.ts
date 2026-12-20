import { describe, expect, it } from 'vitest';
import { extractBearerToken, isAdminEmail } from '../api/_lib/auth';

describe('admin authorization helpers', () => {
  it('extracts bearer tokens', () => {
    expect(extractBearerToken('Bearer abc.def.ghi')).toBe('abc.def.ghi');
    expect(extractBearerToken('bearer   token  ')).toBe('token');
    expect(extractBearerToken('Basic abc')).toBeNull();
    expect(extractBearerToken(undefined)).toBeNull();
    expect(extractBearerToken('Bearer ')).toBeNull();
  });

  it('matches the configured admin email case-insensitively', () => {
    expect(isAdminEmail('Owner@Example.com', 'owner@example.com')).toBe(true);
    expect(isAdminEmail('owner@example.com ', ' OWNER@example.com')).toBe(true);
    expect(isAdminEmail('other@example.com', 'owner@example.com')).toBe(false);
    expect(isAdminEmail(null, 'owner@example.com')).toBe(false);
    expect(isAdminEmail('owner@example.com', '')).toBe(false);
  });
});
