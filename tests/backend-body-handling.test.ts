import type { VercelRequest, VercelResponse } from '@vercel/node';
import { describe, expect, it, vi } from 'vitest';
import { readJsonBody } from '../api/_lib/http';

vi.mock('../api/_lib/supabase', () => ({
  getServiceClient: () => ({}) as unknown,
}));

import downloadHandler from '../api/track/download';
import messageHandler from '../api/admin/messages/[id]';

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
  };
  return { res: res as unknown as VercelResponse, state };
}

interface RequestOptions {
  method: string;
  body?: unknown;
  bodyThrows?: boolean;
  headers?: Record<string, string>;
  query?: Record<string, string>;
}

function createRequest(options: RequestOptions): VercelRequest {
  const req: Record<string, unknown> = {
    method: options.method,
    headers: options.headers ?? {},
    query: options.query ?? {},
  };
  if (options.bodyThrows) {
    Object.defineProperty(req, 'body', {
      get() {
        throw new Error('Invalid JSON');
      },
    });
  } else {
    req.body = options.body;
  }
  return req as unknown as VercelRequest;
}

function errorCode(state: MockResponseState): string | undefined {
  return (state.body as { error?: { code?: string } } | null)?.error?.code;
}

function expectNoInternalDetails(state: MockResponseState): void {
  const serialized = JSON.stringify(state.body);
  expect(serialized).not.toMatch(/Invalid JSON|stack|node_modules|at \\/);
}

describe('readJsonBody', () => {
  it('returns null when the Vercel body getter throws on malformed JSON', () => {
    expect(readJsonBody(createRequest({ method: 'POST', bodyThrows: true }))).toBeNull();
  });

  it('keeps the existing behavior for empty or missing bodies', () => {
    expect(readJsonBody(createRequest({ method: 'POST' }))).toEqual({});
  });

  it('parses valid objects and JSON strings', () => {
    expect(readJsonBody(createRequest({ method: 'POST', body: { a: 1 } }))).toEqual({ a: 1 });
    expect(
      readJsonBody(createRequest({ method: 'POST', body: '{"projectSlug":"unknown"}' })),
    ).toEqual({ projectSlug: 'unknown' });
  });
});

describe('tracking endpoint body handling', () => {
  it('answers 400 for malformed JSON instead of crashing', async () => {
    const { res, state } = createResponse();

    await downloadHandler(createRequest({ method: 'POST', bodyThrows: true }), res);

    expect(state.statusCode).toBe(400);
    expect(errorCode(state)).toBe('invalid_json');
    expectNoInternalDetails(state);
  });

  it('keeps the existing validation for an empty body', async () => {
    const { res, state } = createResponse();

    await downloadHandler(createRequest({ method: 'POST', body: {} }), res);

    expect(state.statusCode).toBe(400);
    expect(errorCode(state)).toBe('validation_failed');
  });
});

describe('admin message PATCH authentication', () => {
  it('rejects an unauthenticated request before reading the body', async () => {
    const { res, state } = createResponse();

    await messageHandler(
      createRequest({
        method: 'PATCH',
        bodyThrows: true,
        query: { id: '123e4567-e89b-42d3-a456-426614174000' },
      }),
      res,
    );

    expect(state.statusCode).toBe(401);
    expect(errorCode(state)).toBe('unauthorized');
    expectNoInternalDetails(state);
  });
});
