export const DEFAULT_CONTACT_TO_EMAIL = 'ayaantabani606@gmail.com';

export interface ServerEnv {
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  resendApiKey: string;
  contactToEmail: string;
  contactFromEmail: string;
  adminEmail: string;
  allowedOrigins: string[];
}

function read(name: string): string {
  return (process.env[name] ?? '').trim();
}

/** Reads server-only configuration at call time (not import time) for testability. */
export function getServerEnv(): ServerEnv {
  return {
    supabaseUrl: read('SUPABASE_URL'),
    supabaseServiceRoleKey: read('SUPABASE_SERVICE_ROLE_KEY'),
    resendApiKey: read('RESEND_API_KEY'),
    contactToEmail: read('CONTACT_TO_EMAIL') || DEFAULT_CONTACT_TO_EMAIL,
    contactFromEmail: read('CONTACT_FROM_EMAIL'),
    adminEmail: read('ADMIN_EMAIL').toLowerCase(),
    allowedOrigins: read('ALLOWED_ORIGINS')
      .split(',')
      .map((value) => value.trim().replace(/\/+$/, ''))
      .filter(Boolean),
  };
}

export function isSupabaseConfigured(env: ServerEnv = getServerEnv()): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}
