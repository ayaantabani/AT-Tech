import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getServerEnv } from './env.js';

export type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown> | unknown;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Allows browser calls from the configured frontend origins (e.g. the GitHub
 * Pages site) while keeping credentials out of the browser.
 */
export function applyCors(req: VercelRequest, res: VercelResponse): void {
  const originHeader = req.headers.origin;
  const origin = typeof originHeader === 'string' ? originHeader.replace(/\/+$/, '') : '';
  const allowed = getServerEnv().allowedOrigins;

  if (origin && (allowed.includes(origin) || allowed.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

/** Returns true when the request was an OPTIONS preflight and has been answered. */
export function handlePreflight(req: VercelRequest, res: VercelResponse): boolean {
  if (req.method !== 'OPTIONS') return false;
  applyCors(req, res);
  res.status(204).end();
  return true;
}

export function requireMethod(
  req: VercelRequest,
  res: VercelResponse,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
): boolean {
  if (req.method === method) return true;
  res.setHeader('Allow', method);
  sendError(res, 405, 'method_not_allowed', `Use ${method} for this endpoint.`);
  return false;
}

export function sendData(res: VercelResponse, status: number, data: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json({ ok: true, data });
}

export function sendError(
  res: VercelResponse,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json({
    ok: false,
    error: {
      code,
      message,
      ...(fields ? { fields } : {}),
    },
  });
}

/** Parses JSON bodies sent by fetch or as plain text by sendBeacon. */
export function parseJsonBody(body: unknown): Record<string, unknown> {
  const raw = Buffer.isBuffer(body) ? body.toString('utf8') : body;
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return isRecord(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return isRecord(body) ? body : {};
}

/**
 * Reads the request body safely. Vercel's `req.body` getter throws on
 * malformed JSON; that is a client error, so return null and let the handler
 * answer 400 instead of crashing with an unhandled 500.
 */
export function readJsonBody(req: VercelRequest): Record<string, unknown> | null {
  try {
    return parseJsonBody(req.body);
  } catch {
    return null;
  }
}

export function readText(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === 'string' ? value.replaceAll('\u0000', '').trim() : '';
}

/** Vercel query values can be a string or an array of strings. */
export function queryString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? '';
  return value?.trim() ?? '';
}

/**
 * Client address used only for in-memory rate limiting. It is never stored in
 * the database or returned to the client.
 */
export function readClientKey(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const first = (raw ?? '').split(',')[0]?.trim();
  return first || req.socket?.remoteAddress || 'unknown';
}

export function applyRateLimitHeaders(
  res: VercelResponse,
  retryAfterSeconds: number,
): void {
  if (retryAfterSeconds > 0) res.setHeader('Retry-After', String(retryAfterSeconds));
}
