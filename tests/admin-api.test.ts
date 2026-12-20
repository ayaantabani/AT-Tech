import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/admin/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: async () => ({
        data: { session: { access_token: 'test-token' } },
        error: null,
      }),
    },
  },
}));

import { adminFetch } from '../src/admin/lib/api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('adminFetch', () => {
  it('passes the AbortSignal and bearer token to fetch', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ ok: true, data: { user: { email: 'admin@example.com' } } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    const data = await adminFetch<{ user: { email: string } }>('/api/admin/me', {
      signal: controller.signal,
    });

    expect(data.user.email).toBe('admin@example.com');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/admin/me');
    expect(init.signal).toBe(controller.signal);
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer test-token');
  });

  it('surfaces API errors with their status and code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              ok: false,
              error: { code: 'forbidden', message: 'Not allowed.' },
            }),
            { status: 403, headers: { 'Content-Type': 'application/json' } },
          ),
      ),
    );

    await expect(adminFetch('/api/admin/stats')).rejects.toMatchObject({
      status: 403,
      code: 'forbidden',
      message: 'Not allowed.',
    });
  });
});
