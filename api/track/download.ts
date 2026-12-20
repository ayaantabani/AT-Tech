import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  applyCors,
  applyRateLimitHeaders,
  handlePreflight,
  readJsonBody,
  readClientKey,
  requireMethod,
  sendData,
  sendError,
} from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rate-limit.js';
import { getServiceClient } from '../_lib/supabase.js';
import { projectNameFor, TRACKED_PROJECT_SLUGS } from '../_lib/projects.js';
import { validateProjectSlug, validateSessionId } from '../_lib/validation.js';

const RATE_LIMIT = { limit: 30, windowMs: 60 * 1000 };

/**
 * POST /api/track/download
 * Records that a visitor initiated a ZIP download. It cannot confirm the file
 * finished transferring, so the stored status is `initiated` - never
 * "completed". The browser then follows the unchanged GitHub ZIP URL even if
 * this endpoint fails.
 */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  applyCors(req, res);
  if (handlePreflight(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;

  const rate = checkRateLimit(
    `download:${readClientKey(req)}`,
    RATE_LIMIT.limit,
    RATE_LIMIT.windowMs,
  );
  applyRateLimitHeaders(res, rate.retryAfterSeconds);
  if (!rate.allowed) {
    sendError(res, 429, 'rate_limited', 'Too many download events.');
    return;
  }

  const body = readJsonBody(req);
  if (!body) {
    sendError(res, 400, 'invalid_json', 'The request body must be valid JSON.');
    return;
  }
  const slug = validateProjectSlug(body.projectSlug, TRACKED_PROJECT_SLUGS);
  const projectName = slug ? projectNameFor(slug) : null;
  if (!slug || !projectName) {
    sendError(res, 400, 'validation_failed', 'Unknown project.');
    return;
  }

  const sessionId = validateSessionId(body.sessionId);

  const supabase = getServiceClient();
  if (!supabase) {
    sendError(res, 503, 'backend_not_configured', 'Download analytics is not configured.');
    return;
  }

  const { error } = await supabase.from('project_downloads').insert({
    project_slug: slug,
    project_name: projectName,
    status: 'initiated',
    session_id: sessionId,
  });

  if (error) {
    sendError(res, 503, 'database_error', 'The download event could not be recorded.');
    return;
  }

  sendData(res, 202, { recorded: true, status: 'initiated' });
}
