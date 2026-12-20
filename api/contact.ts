import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getServerEnv } from './_lib/env.js';
import { sendContactEmail } from './_lib/email.js';
import {
  applyCors,
  applyRateLimitHeaders,
  handlePreflight,
  readJsonBody,
  readClientKey,
  requireMethod,
  sendData,
  sendError,
} from './_lib/http.js';
import { checkRateLimit } from './_lib/rate-limit.js';
import { getServiceClient } from './_lib/supabase.js';
import {
  isHoneypotFilled,
  parseContactInput,
  validateContactInput,
} from './_lib/validation.js';

const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };
const DUPLICATE_WINDOW_MS = 5 * 60 * 1000;

/**
 * POST /api/contact
 * Validates, stores the message in Supabase, and sends it with Resend.
 * If email delivery fails the stored message keeps `email_status = 'failed'`
 * so the admin can follow up.
 */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  applyCors(req, res);
  if (handlePreflight(req, res)) return;
  if (!requireMethod(req, res, 'POST')) return;

  const rate = checkRateLimit(`contact:${readClientKey(req)}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);
  applyRateLimitHeaders(res, rate.retryAfterSeconds);
  if (!rate.allowed) {
    sendError(res, 429, 'rate_limited', 'Too many messages. Please try again later.');
    return;
  }

  const body = readJsonBody(req);
  if (!body) {
    sendError(res, 400, 'invalid_json', 'The request body must be valid JSON.');
    return;
  }

  // Bots fill hidden fields. Answer politely and send nothing.
  if (isHoneypotFilled(body)) {
    sendData(res, 200, { received: true });
    return;
  }

  const input = parseContactInput(body);
  const fields = validateContactInput(input);
  if (Object.keys(fields).length > 0) {
    sendError(res, 400, 'validation_failed', 'Please check the highlighted fields.', fields);
    return;
  }

  const supabase = getServiceClient();
  if (!supabase) {
    sendError(
      res,
      503,
      'backend_not_configured',
      'The message service is not configured yet. Please try again later.',
    );
    return;
  }

  try {
    // Idempotency: ignore an identical message submitted twice in a few minutes.
    const duplicateSince = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
    const { data: duplicate, error: duplicateError } = await supabase
      .from('contact_messages')
      .select('id')
      .eq('email', input.email)
      .eq('subject', input.subject)
      .eq('message', input.message)
      .gte('created_at', duplicateSince)
      .limit(1)
      .maybeSingle();

    if (duplicateError) {
      sendError(res, 500, 'database_error', 'Your message could not be saved right now.');
      return;
    }
    if (duplicate) {
      sendData(res, 200, { received: true, duplicate: true });
      return;
    }

    const { data: inserted, error: insertError } = await supabase
      .from('contact_messages')
      .insert({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        project_type: input.projectType || null,
        budget: input.budget || null,
        email_status: 'pending',
      })
      .select('id')
      .single();

    if (insertError || !inserted) {
      sendError(res, 500, 'database_error', 'Your message could not be saved right now.');
      return;
    }

    const env = getServerEnv();
    const email = await sendContactEmail(input, {
      apiKey: env.resendApiKey,
      from: env.contactFromEmail,
      to: env.contactToEmail,
    });

    await supabase
      .from('contact_messages')
      .update({
        email_status: email.ok ? 'sent' : 'failed',
        email_error: email.ok ? null : (email.error ?? 'Unknown email error.').slice(0, 500),
      })
      .eq('id', inserted.id);

    if (email.ok) {
      sendData(res, 200, { received: true, delivery: 'sent' });
    } else {
      // The message is safely stored; only the email notification is delayed.
      sendData(res, 202, { received: true, delivery: 'stored' });
    }
  } catch (error) {
    console.error('Contact endpoint failed', error);
    sendError(res, 500, 'server_error', 'Your message could not be processed right now.');
  }
}
