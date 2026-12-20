import { describe, expect, it } from 'vitest';
import {
  isHoneypotFilled,
  isUuid,
  normalizePagePath,
  parseContactInput,
  parseDateRange,
  parsePagination,
  sanitizeSearch,
  validateContactInput,
  validateProjectSlug,
  validateSessionId,
} from '../api/_lib/validation';

const validInput = {
  name: 'Ayaan Tabani',
  email: 'ayaan@example.com',
  subject: 'A new website',
  message: 'I would like to discuss a new project with you.',
  projectType: '',
  budget: '',
};

describe('contact payload validation', () => {
  it('accepts a valid payload', () => {
    expect(validateContactInput(validInput)).toEqual({});
  });

  it('requires every core field', () => {
    const errors = validateContactInput(parseContactInput({}));
    expect(errors).toEqual({
      name: 'Please enter your name.',
      email: 'Please enter your email address.',
      subject: 'Please add a subject.',
      message: 'Please include a message.',
    });
  });

  it('rejects invalid emails and short values', () => {
    expect(validateContactInput({ ...validInput, email: 'not-an-email' }).email).toBeDefined();
    expect(validateContactInput({ ...validInput, email: 'trailing@example.com.' }).email).toBeDefined();
    expect(validateContactInput({ ...validInput, name: 'A' }).name).toBeDefined();
    expect(validateContactInput({ ...validInput, subject: 'Hi' }).subject).toBeDefined();
    expect(validateContactInput({ ...validInput, message: 'Too short' }).message).toBeDefined();
  });

  it('rejects over-long fields', () => {
    const errors = validateContactInput({
      ...validInput,
      name: 'A'.repeat(81),
      subject: 'S'.repeat(121),
      message: 'M'.repeat(2001),
      projectType: 'P'.repeat(81),
    });
    expect(errors.name).toBeDefined();
    expect(errors.subject).toBeDefined();
    expect(errors.message).toBeDefined();
    expect(errors.projectType).toBeDefined();
  });

  it('trims text and strips null bytes', () => {
    const input = parseContactInput({ name: '  Ayaan\u0000  ', email: ' a@b.co ' });
    expect(input.name).toBe('Ayaan');
    expect(input.email).toBe('a@b.co');
  });

  it('detects a filled honeypot', () => {
    expect(isHoneypotFilled({ company: 'spam' })).toBe(true);
    expect(isHoneypotFilled({ company: '   ' })).toBe(false);
    expect(isHoneypotFilled({})).toBe(false);
  });
});

describe('tracking input validation', () => {
  it('normalizes page paths and drops query strings and hashes', () => {
    expect(normalizePagePath('/projects/earthscape?x=1#top')).toBe('/projects/earthscape');
    expect(normalizePagePath('/about')).toBe('/about');
    expect(normalizePagePath('https://evil.example/')).toBeNull();
    expect(normalizePagePath('')).toBeNull();
    expect(normalizePagePath(`/${'a'.repeat(400)}`)).toBeNull();
  });

  it('validates project slugs against an allowlist', () => {
    expect(validateProjectSlug('earthscape', ['earthscape', 'plantpal'])).toBe('earthscape');
    expect(validateProjectSlug('unknown', ['earthscape'])).toBeNull();
    expect(validateProjectSlug('Earth Scape', ['earthscape'])).toBeNull();
  });

  it('validates anonymous session ids', () => {
    expect(validateSessionId('123e4567-e89b-12d3-a456-426614174000')).toBe(
      '123e4567-e89b-12d3-a456-426614174000',
    );
    expect(validateSessionId('short')).toBeNull();
    expect(validateSessionId(42)).toBeNull();
  });
});

describe('date range and pagination', () => {
  const now = new Date('2026-12-17T12:00:00.000Z');

  it('defaults to the last 30 days', () => {
    const range = parseDateRange(undefined, undefined, now);
    if ('error' in range) throw new Error(range.error);
    expect(range.toIso).toBe(now.toISOString());
    expect(range.fromIso).toBe('2026-11-17T12:00:00.000Z');
  });

  it('includes the whole day for a date-only end value', () => {
    const range = parseDateRange('2026-12-01', '2026-12-17', now);
    if ('error' in range) throw new Error(range.error);
    expect(range.fromIso).toBe('2026-12-01T00:00:00.000Z');
    expect(range.toIso).toBe('2026-12-17T23:59:59.999Z');
  });

  it('rejects reversed and oversized ranges', () => {
    const reversed = parseDateRange('2026-12-17', '2026-12-01', now);
    expect('error' in reversed).toBe(true);

    const oversized = parseDateRange('2024-01-01', '2026-12-17', now);
    expect('error' in oversized).toBe(true);
  });

  it('parses pagination with limits', () => {
    expect(parsePagination('2', '20')).toEqual({ page: 2, pageSize: 20, from: 20, to: 39 });
    expect(parsePagination(undefined, undefined, 50)).toEqual({
      page: 1,
      pageSize: 20,
      from: 0,
      to: 19,
    });
    expect(parsePagination('0', '999', 100).pageSize).toBe(100);
  });
});

describe('search sanitization', () => {
  it('removes PostgREST filter syntax', () => {
    expect(sanitizeSearch('  hello,world) or (1=1)  ')).toBe('hello world or 1=1');
    expect(sanitizeSearch('100%')).toBe('100');
    expect(sanitizeSearch(null)).toBe('');
  });

  it('validates UUIDs', () => {
    expect(isUuid('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
    expect(isUuid('not-a-uuid')).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});
