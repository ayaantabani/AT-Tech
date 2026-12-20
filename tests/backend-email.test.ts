import { describe, expect, it, vi } from 'vitest';
import { sendContactEmail } from '../api/_lib/email';
import type { ContactInput } from '../api/_lib/validation';

const values: ContactInput = {
  name: 'Ayaan Tabani',
  email: 'sender@example.com',
  subject: 'New project',
  message: 'I would like to discuss a new website project.',
  projectType: 'Website development',
  budget: 'Small project',
};

const config = {
  apiKey: 'test-key',
  from: 'AT Tech <no-reply@example.com>',
  to: 'owner@example.com',
};

describe('contact email delivery', () => {
  it('sends a plain-text email through Resend', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 200 }));

    const result = await sendContactEmail(values, config, fetchMock as unknown as typeof fetch);

    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');

    const payload = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(payload.to).toEqual(['owner@example.com']);
    expect(payload.reply_to).toBe('sender@example.com');
    expect(payload.subject).toBe('[AT Tech] New project');
    expect(payload.text).toContain('Name: Ayaan Tabani');
    expect(payload.text).toContain('Project type: Website development');
    // The API key must never be part of the payload.
    expect(JSON.stringify(payload)).not.toContain('test-key');
  });

  it('reports a non-OK provider response', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 422 }));
    const result = await sendContactEmail(values, config, fetchMock as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('422');
  });

  it('reports network failures instead of throwing', async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error('network offline');
    });
    const result = await sendContactEmail(values, config, fetchMock as unknown as typeof fetch);
    expect(result).toEqual({ ok: false, error: 'network offline' });
  });

  it('refuses to call the provider without credentials', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 200 }));
    const result = await sendContactEmail(
      values,
      { ...config, apiKey: '' },
      fetchMock as unknown as typeof fetch,
    );
    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
