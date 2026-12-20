import type { VercelRequest, VercelResponse } from '@vercel/node';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetRateLimits } from '../api/_lib/rate-limit';

const mocks = vi.hoisted(() => ({
  supabase: null as unknown,
  emailResult: { ok: true } as { ok: boolean; error?: string },
  emailCalls: 0,
  inserts: [] as Array<Record<string, unknown>>,
  updates: [] as Array<Record<string, unknown>>,
}));

vi.mock('../api/_lib/supabase', () => ({
  getServiceClient: () => mocks.supabase,
}));

vi.mock('../api/_lib/email', () => ({
  sendContactEmail: async () => {
    mocks.emailCalls += 1;
    return mocks.emailResult;
  },
}));

import handler from '../api/contact';

interface DbOptions {
  duplicate?: boolean;
  insertError?: boolean;
}

function setSupabase(options: DbOptions = {}) {
  mocks.supabase = {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            eq: () => ({
              gte: () => ({
                limit: () => ({
                  maybeSingle: async () => ({
                    data: options.duplicate ? { id: 'duplicate-id' } : null,
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        }),
      }),
      insert: (row: Record<string, unknown>) => {
        mocks.inserts.push(row);
        return {
          select: () => ({
            single: async () =>
              options.insertError
                ? { data: null, error: new Error('insert failed') }
                : { data: { id: 'message-1' }, error: null },
          }),
        };
      },
      update: (patch: Record<string, unknown>) => {
        mocks.updates.push(patch);
        return { eq: async () => ({ error: null }) };
      },
    }),
  };
}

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
    end() {
      return res;
    },
    send(body: unknown) {
      state.body = body;
      return res;
    },
  };
  return { res: res as unknown as VercelResponse, state };
}

const validBody = {
  name: 'Ayaan Tabani',
  email: 'sender@example.com',
  subject: 'New project',
  message: 'I would like to discuss a new website project with you.',
  projectType: 'Website development',
  budget: '',
};

function createRequest(body: unknown, bodyThrows = false): VercelRequest {
  const req: Record<string, unknown> = {
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.9' },
  };
  if (bodyThrows) {
    Object.defineProperty(req, 'body', {
      get() {
        throw new Error('Invalid JSON');
      },
    });
  } else {
    req.body = body;
  }
  return req as unknown as VercelRequest;
}

interface ApiBody {
  ok: boolean;
  data?: { delivery?: string; received?: boolean };
  error?: { code?: string; fields?: Record<string, string> };
}

beforeEach(() => {
  resetRateLimits();
  mocks.emailResult = { ok: true };
  mocks.emailCalls = 0;
  mocks.inserts = [];
  mocks.updates = [];
  setSupabase();
});

describe('POST /api/contact', () => {
  it('stores the message and sends email', async () => {
    const { res, state } = createResponse();

    await handler(createRequest(validBody), res);

    const body = state.body as ApiBody;
    expect(state.statusCode).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data?.delivery).toBe('sent');
    expect(mocks.inserts).toHaveLength(1);
    expect(mocks.inserts[0]).toMatchObject({ email: 'sender@example.com', email_status: 'pending' });
    expect(mocks.updates.at(-1)).toMatchObject({ email_status: 'sent' });
    expect(mocks.emailCalls).toBe(1);
  });

  it('keeps the message when the email provider fails', async () => {
    mocks.emailResult = { ok: false, error: 'provider down' };
    const { res, state } = createResponse();

    await handler(createRequest(validBody), res);

    const body = state.body as ApiBody;
    expect(state.statusCode).toBe(202);
    expect(body.data?.delivery).toBe('stored');
    expect(mocks.inserts).toHaveLength(1);
    expect(mocks.updates.at(-1)).toMatchObject({ email_status: 'failed' });
  });

  it('reports a database failure without claiming success', async () => {
    setSupabase({ insertError: true });
    const { res, state } = createResponse();

    await handler(createRequest(validBody), res);

    expect(state.statusCode).toBe(500);
    expect((state.body as ApiBody).error?.code).toBe('database_error');
    expect(mocks.emailCalls).toBe(0);
  });

  it('ignores honeypot submissions without storing or emailing', async () => {
    const { res, state } = createResponse();

    await handler(createRequest({ ...validBody, company: 'spam-bot' }), res);

    expect(state.statusCode).toBe(200);
    expect(mocks.inserts).toHaveLength(0);
    expect(mocks.emailCalls).toBe(0);
  });

  it('rejects invalid fields with field errors', async () => {
    const { res, state } = createResponse();

    await handler(createRequest({ ...validBody, email: 'not-an-email', name: '' }), res);

    const body = state.body as ApiBody;
    expect(state.statusCode).toBe(400);
    expect(body.error?.code).toBe('validation_failed');
    expect(body.error?.fields?.email).toBeDefined();
    expect(body.error?.fields?.name).toBeDefined();
    expect(mocks.inserts).toHaveLength(0);
  });

  it('does not store or re-email a duplicate submission', async () => {
    setSupabase({ duplicate: true });
    const { res, state } = createResponse();

    await handler(createRequest(validBody), res);

    expect(state.statusCode).toBe(200);
    expect(mocks.inserts).toHaveLength(0);
    expect(mocks.emailCalls).toBe(0);
  });

  it('rejects malformed JSON with a safe 400 instead of crashing', async () => {
    const { res, state } = createResponse();

    await handler(createRequest(undefined, true), res);

    const body = state.body as ApiBody;
    expect(state.statusCode).toBe(400);
    expect(body.error?.code).toBe('invalid_json');
    expect(JSON.stringify(state.body)).not.toMatch(/Invalid JSON|stack|node_modules/);
    expect(mocks.inserts).toHaveLength(0);
    expect(mocks.emailCalls).toBe(0);
  });

  it('rate limits repeated submissions from one client', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const { res } = createResponse();
      await handler(createRequest(validBody), res);
    }

    const { res, state } = createResponse();
    await handler(createRequest(validBody), res);

    expect(state.statusCode).toBe(429);
  });
});
