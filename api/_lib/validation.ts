export const CONTACT_LIMITS = {
  name: 80,
  email: 254,
  subject: 120,
  message: 2000,
  projectType: 80,
  budget: 80,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PROJECT_SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;
const SESSION_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

export const HONEYPOT_FIELD = 'company';

export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  projectType: string;
  budget: string;
}

export type FieldErrors = Record<string, string>;

function text(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === 'string' ? value.replaceAll('\u0000', '').trim() : '';
}

export function parseContactInput(body: Record<string, unknown>): ContactInput {
  return {
    name: text(body, 'name'),
    email: text(body, 'email'),
    subject: text(body, 'subject'),
    message: text(body, 'message'),
    projectType: text(body, 'projectType'),
    budget: text(body, 'budget'),
  };
}

export function validateContactInput(input: ContactInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.name) errors.name = 'Please enter your name.';
  else if (input.name.length < 2) errors.name = 'Your name needs at least 2 characters.';
  else if (input.name.length > CONTACT_LIMITS.name) {
    errors.name = `Please keep your name under ${CONTACT_LIMITS.name} characters.`;
  }

  if (!input.email) errors.email = 'Please enter your email address.';
  else if (input.email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.subject) errors.subject = 'Please add a subject.';
  else if (input.subject.length < 3) errors.subject = 'The subject needs at least 3 characters.';
  else if (input.subject.length > CONTACT_LIMITS.subject) {
    errors.subject = `Please keep the subject under ${CONTACT_LIMITS.subject} characters.`;
  }

  if (!input.message) errors.message = 'Please include a message.';
  else if (input.message.length < 20) {
    errors.message = 'Please add a little more detail (at least 20 characters).';
  } else if (input.message.length > CONTACT_LIMITS.message) {
    errors.message = `Please keep your message under ${CONTACT_LIMITS.message} characters.`;
  }

  if (input.projectType.length > CONTACT_LIMITS.projectType) {
    errors.projectType = 'Please choose a shorter project type.';
  }
  if (input.budget.length > CONTACT_LIMITS.budget) {
    errors.budget = 'Please choose a shorter budget option.';
  }

  return errors;
}

/** Hidden field that people never fill in; bots usually do. */
export function isHoneypotFilled(body: Record<string, unknown>): boolean {
  const value = body[HONEYPOT_FIELD];
  return typeof value === 'string' && value.trim().length > 0;
}

/** Stores only the pathname: no query strings, fragments, or origins. */
export function normalizePagePath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw.startsWith('/')) return null;
  const path = raw.split('#')[0]?.split('?')[0]?.replace(/\/{2,}/g, '/') ?? '';
  if (!path.startsWith('/') || path.length > 300) return null;
  return path;
}

export function validateProjectSlug(value: unknown, allowed: readonly string[]): string | null {
  if (typeof value !== 'string') return null;
  const slug = value.trim();
  return PROJECT_SLUG_PATTERN.test(slug) && allowed.includes(slug) ? slug : null;
}

export function validateSessionId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const id = value.trim();
  return SESSION_ID_PATTERN.test(id) ? id : null;
}

export interface DateRange {
  fromIso: string;
  toIso: string;
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value.trim());
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Parses optional `from`/`to` query values. Defaults to the last 30 days and is
 * capped at 366 days. A date-only `to` value includes the whole day.
 */
export function parseDateRange(
  fromRaw: unknown,
  toRaw: unknown,
  now: Date = new Date(),
  defaultDays = 30,
): DateRange | { error: string } {
  const toIsDateOnly = typeof toRaw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(toRaw.trim());
  let to = parseDate(toRaw) ?? now;
  if (toIsDateOnly) to = new Date(to.getTime() + 24 * 60 * 60 * 1000 - 1);

  const from = parseDate(fromRaw) ?? new Date(to.getTime() - defaultDays * 24 * 60 * 60 * 1000);

  if (from.getTime() > to.getTime()) {
    return { error: 'The start date must be before the end date.' };
  }
  if (to.getTime() - from.getTime() > 366 * 24 * 60 * 60 * 1000) {
    return { error: 'The date range is limited to 366 days.' };
  }
  return { fromIso: from.toISOString(), toIso: to.toISOString() };
}

export interface Pagination {
  page: number;
  pageSize: number;
  from: number;
  to: number;
}

export function parsePagination(
  pageRaw: unknown,
  pageSizeRaw: unknown,
  maxPageSize = 50,
): Pagination {
  const page = Math.max(1, Number.parseInt(String(pageRaw ?? '1'), 10) || 1);
  const requested = Number.parseInt(String(pageSizeRaw ?? '20'), 10) || 20;
  const pageSize = Math.min(maxPageSize, Math.max(1, requested));
  const from = (page - 1) * pageSize;
  return { page, pageSize, from, to: from + pageSize - 1 };
}

/** Keeps user input from injecting extra PostgREST filter expressions. */
export function sanitizeSearch(value: unknown, maxLength = 100): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[%(),."\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isUuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}
