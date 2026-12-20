import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireAdmin, type AdminIdentity } from './auth.js';
import {
  applyCors,
  applyRateLimitHeaders,
  handlePreflight,
  readClientKey,
  requireMethod,
  sendError,
} from './http.js';
import { checkRateLimit } from './rate-limit.js';
import { getServiceClient } from './supabase.js';

export interface AdminContext {
  admin: AdminIdentity;
  supabase: SupabaseClient;
}

const RATE_LIMIT = { limit: 120, windowMs: 60 * 1000 };

/**
 * Shared guard for every /api/admin endpoint: CORS, method, rate limit,
 * Supabase access-token verification, admin email check, and admin mapping.
 */
export async function prepareAdmin(
  req: VercelRequest,
  res: VercelResponse,
  method: 'GET' | 'PATCH' | 'DELETE',
): Promise<AdminContext | null> {
  applyCors(req, res);
  if (handlePreflight(req, res)) return null;
  if (!requireMethod(req, res, method)) return null;

  const rate = checkRateLimit(`admin:${readClientKey(req)}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);
  applyRateLimitHeaders(res, rate.retryAfterSeconds);
  if (!rate.allowed) {
    sendError(res, 429, 'rate_limited', 'Too many admin requests.');
    return null;
  }

  const supabase = getServiceClient();
  const admin = await requireAdmin(req, res, supabase);
  if (!admin || !supabase) return null;

  return { admin, supabase };
}
