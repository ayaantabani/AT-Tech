import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getServerEnv } from './env.js';
import { sendError } from './http.js';

export interface AdminIdentity {
  id: string;
  email: string;
}

export function extractBearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

/** Pure check used by API handlers and tests. */
export function isAdminEmail(
  email: string | null | undefined,
  adminEmail: string,
): boolean {
  if (!email || !adminEmail) return false;
  return email.trim().toLowerCase() === adminEmail.trim().toLowerCase();
}

/**
 * Verifies the Supabase access token, the configured admin email, and the
 * admin_users mapping. Frontend route guards are never trusted on their own.
 */
export async function requireAdmin(
  req: VercelRequest,
  res: VercelResponse,
  supabase: SupabaseClient | null,
): Promise<AdminIdentity | null> {
  if (!supabase) {
    sendError(res, 503, 'backend_not_configured', 'The admin backend is not configured.');
    return null;
  }

  const authorization = req.headers.authorization;
  const token = extractBearerToken(
    typeof authorization === 'string' ? authorization : undefined,
  );
  if (!token) {
    sendError(res, 401, 'unauthorized', 'Sign in is required.');
    return null;
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    sendError(res, 401, 'invalid_session', 'Your session is invalid or has expired.');
    return null;
  }

  const adminEmail = getServerEnv().adminEmail;
  if (!isAdminEmail(data.user.email, adminEmail)) {
    sendError(res, 403, 'forbidden', 'This account is not authorized for the admin dashboard.');
    return null;
  }

  const { data: mapping, error: mappingError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (mappingError) {
    sendError(res, 500, 'database_error', 'Could not verify admin access.');
    return null;
  }
  if (!mapping) {
    sendError(res, 403, 'forbidden', 'This account is not authorized for the admin dashboard.');
    return null;
  }

  return { id: data.user.id, email: data.user.email ?? '' };
}
