import type { ContactInput } from './validation.js';

export interface EmailConfig {
  apiKey: string;
  from: string;
  to: string;
}

export interface EmailResult {
  ok: boolean;
  error?: string;
}

function buildText(values: ContactInput): string {
  return [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    values.projectType ? `Project type: ${values.projectType}` : '',
    values.budget ? `Budget: ${values.budget}` : '',
    '',
    values.message,
  ]
    .filter((line) => line !== '')
    .join('\n');
}

/**
 * Sends the contact message with the Resend HTTP API. The API key is only ever
 * read from server environment variables.
 */
export async function sendContactEmail(
  values: ContactInput,
  config: EmailConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<EmailResult> {
  if (!config.apiKey || !config.from) {
    return { ok: false, error: 'Email delivery is not configured (missing API key or sender).' };
  }

  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: values.email,
        subject: `[AT Tech] ${values.subject}`,
        text: buildText(values),
      }),
    });

    if (!response.ok) {
      return { ok: false, error: `The email service responded with status ${response.status}.` };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown email delivery error.',
    };
  }
}
