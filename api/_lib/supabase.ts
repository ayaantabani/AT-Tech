import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerEnv, isSupabaseConfigured } from './env.js';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

/**
 * Service-role client. It must never be imported by frontend code: the key is
 * read from server environment variables only.
 */
export function getServiceClient(): SupabaseClient | null {
  const env = getServerEnv();
  if (!isSupabaseConfigured(env)) return null;

  const key = `${env.supabaseUrl}|${env.supabaseServiceRoleKey}`;
  if (!cachedClient || cachedKey !== key) {
    cachedClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    cachedKey = key;
  }
  return cachedClient;
}
