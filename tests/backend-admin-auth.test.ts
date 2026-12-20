import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { requireAdmin } from '../api/_lib/auth';

interface MockResponseState {
  statusCode: number;
  body: unknown;
  headers: Record<string, string>;
}

function createResponse(): { res: VercelResponse; state: MockResponseState } {
  const state: MockResponseState = { statusCode: 200, body: null, headers: {} };
  const res = {
    setHeader(key: string, value: string) {
      state.headers[key] = value;
    },
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(body: unknown) {
      state.body = body;
      return res;
    },
  };
  return { res: res as unknown as VercelResponse, state };
}

function createRequest(authorization?: string): VercelRequest {
  return {
    method: 'GET',
    headers: authorization ? { authorization } : {},
  } as unknown as VercelRequest;
}

function createSupabase(
  user: { id: string; email: string } | null,
  isMapped: boolean,
): SupabaseClient {
  return {
    auth: {
      getUser: async () =>
        user
          ? { data: { user }, error: null }
          : { data: { user: null }, error: new Error('invalid token') },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: isMapped && user ? { user_id: user.id } : null,
            error: null,
          }),
        }),
      }),
    }),
  } as unknown as SupabaseClient;
}

function errorCode(state: MockResponseState): string | undefined {
  const body = state.body as { error?: { code?: string } } | null;
  return body?.error?.code;
}

afterEach(() => vi.unstubAllEnvs());

describe('admin API authorization', () => {
  it('rejects requests with no bearer token', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.com');
    const { res, state } = createResponse();

    const result = await requireAdmin(
      createRequest(),
      res,
      createSupabase({ id: 'u1', email: 'admin@example.com' }, true),
    );

    expect(result).toBeNull();
    expect(state.statusCode).toBe(401);
    expect(errorCode(state)).toBe('unauthorized');
  });

  it('rejects an invalid or expired token', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.com');
    const { res, state } = createResponse();

    const result = await requireAdmin(createRequest('Bearer expired'), res, createSupabase(null, false));

    expect(result).toBeNull();
    expect(state.statusCode).toBe(401);
    expect(errorCode(state)).toBe('invalid_session');
  });

  it('rejects a signed-in user who is not the configured admin', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.com');
    const { res, state } = createResponse();

    const result = await requireAdmin(
      createRequest('Bearer valid'),
      res,
      createSupabase({ id: 'u2', email: 'someone@example.com' }, true),
    );

    expect(result).toBeNull();
    expect(state.statusCode).toBe(403);
    expect(errorCode(state)).toBe('forbidden');
  });

  it('rejects the admin email without a database mapping', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.com');
    const { res, state } = createResponse();

    const result = await requireAdmin(
      createRequest('Bearer valid'),
      res,
      createSupabase({ id: 'u1', email: 'admin@example.com' }, false),
    );

    expect(result).toBeNull();
    expect(state.statusCode).toBe(403);
  });

  it('fails closed when ADMIN_EMAIL is not configured', async () => {
    const { res, state } = createResponse();

    const result = await requireAdmin(
      createRequest('Bearer valid'),
      res,
      createSupabase({ id: 'u1', email: 'admin@example.com' }, true),
    );

    expect(result).toBeNull();
    expect(state.statusCode).toBe(403);
  });

  it('accepts the configured, mapped admin', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.com');
    const { res } = createResponse();

    const result = await requireAdmin(
      createRequest('Bearer valid'),
      res,
      createSupabase({ id: 'u1', email: 'Admin@Example.com' }, true),
    );

    expect(result).toEqual({ id: 'u1', email: 'Admin@Example.com' });
  });

  it('reports a backend configuration problem instead of allowing access', async () => {
    const { res, state } = createResponse();

    const result = await requireAdmin(createRequest('Bearer valid'), res, null);

    expect(result).toBeNull();
    expect(state.statusCode).toBe(503);
  });
});
