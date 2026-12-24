import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  applyCors,
  applyRateLimitHeaders,
  handlePreflight,
  readJsonBody,
  readClientKey,
  readText,
  requireMethod,
  sendData,
  sendError,
} from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rate-limit.js';
import { getServiceClient } from '../_lib/supabase.js';
import { normalizePagePath, validateSessionId } from '../_lib/validation.js';

const RATE_LIMIT = { limit: 120, windowMs: 60 * 1000 };

/**
 * POST /api/track/pageview
 * Stores an anonymous page view (path + random session id). Never stores IP
 * addresses, names, emails, or precise locations.
 */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  applyCors(req, res);
  if (handlePreflight(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;

  const rate = checkRateLimit(
    `pageview:${readClientKey(req)}`,
    RATE_LIMIT.limit,
    RATE_LIMIT.windowMs,
  );
  applyRateLimitHeaders(res, rate.retryAfterSeconds);
  if (!rate.allowed) {
    sendError(res, 429, 'rate_limited', 'Too many tracking requests.');
    return;
  }

  const body = readJsonBody(req);
  if (!body) {
    sendError(res, 400, 'invalid_json', 'The request body must be valid JSON.');
    return;
  }
  const path = normalizePagePath(body.path);
  if (!path) {
    sendError(res, 400, 'validation_failed', 'A valid page path is required.');
    return;
  }

  const projectSlug = readText(body, 'projectSlug');

  // Never record admin, 404, or test paths (e.g. /admin,
  // /projects/admin, /projects/this-page-does-not-exist).
  const KNOWN_PATHS = new Set(['/', '/about', '/skills', '/services', '/projects', '/contact']);
  const PROJECT_SLUGS = new Set([
    'earthscape',
    'physiolens',
    'karnel-travel-guide',
    'plantpal',
    'at-tech-portfolio',
  ]);
  const cleanPath = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const slugFromPath = /^\/projects\/([a-z0-9-]+)$/.exec(cleanPath)?.[1];
  const trackable =
    KNOWN_PATHS.has(cleanPath) ||
    (slugFromPath !== undefined && PROJECT_SLUGS.has(slugFromPath));
  if (!trackable) {
    sendData(res, 200, { recorded: false });
    return;
  }
  const sessionId = validateSessionId(body.sessionId);

  const supabase = getServiceClient();
  if (!supabase) {
    sendError(res, 503, 'backend_not_configured', 'Analytics is not configured.');
    return;
  }

  const { error } = await supabase.from('page_views').insert({
    path,
    project_slug: slugFromPath && projectSlug === slugFromPath ? projectSlug : slugFromPath ?? null,
    session_id: sessionId,
  });

  if (error) {
    sendError(res, 503, 'database_error', 'The page view could not be recorded.');
    return;
  }

  sendData(res, 200, { recorded: true });
}
