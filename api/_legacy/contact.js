/**
 * Optional server-side contact endpoint (Vercel-style Node function).
 *
 * Why server-side: email credentials must never reach the browser. This
 * function validates the request and forwards it to an email API using
 * environment variables that exist only on the server.
 *
 * Setup (only when you are ready to connect a provider):
 *   1. Deploy the site to Vercel - the `api/` directory becomes a function.
 *   2. Add server environment variables in the hosting dashboard:
 *        RESEND_API_KEY      - API key from your email provider
 *        CONTACT_TO_EMAIL    - inbox that should receive the messages
 *        CONTACT_FROM_EMAIL  - verified sender, e.g. "Portfolio <no-reply@yourdomain.com>"
 *   3. Build the front end with VITE_CONTACT_ENDPOINT=/api/contact
 *
 * If the variables are missing, the endpoint answers 503 and the site keeps
 * its honest fallback instead of pretending the message was sent.
 * No email provider account is connected by this repository.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const LIMITS = {
  name: 80,
  email: 254,
  subject: 120,
  projectType: 80,
  budget: 80,
  message: 2000,
};

// Best-effort rate limiting for a warm serverless instance. A shared store
// (e.g. Upstash Redis) is the durable option for real traffic.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const recent = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = recent.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    recent.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function parseBody(body) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body && typeof body === 'object' ? body : {};
}

function validate(values) {
  const errors = {};
  if (!values.name || values.name.length < 2) errors.name = 'Please enter your name.';
  if (!values.email || !EMAIL_PATTERN.test(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.subject || values.subject.length < 3) errors.subject = 'Please add a subject.';
  if (!values.message || values.message.length < 20) {
    errors.message = 'Please add a little more detail (at least 20 characters).';
  }
  return errors;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  const body = parseBody(req.body);

  // Honeypot: bots fill hidden fields. Answer politely and send nothing.
  if (typeof body.company === 'string' && body.company.trim().length > 0) {
    return res.status(200).json({ ok: true });
  }

  const values = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    subject: clean(body.subject, LIMITS.subject),
    projectType: clean(body.projectType, LIMITS.projectType),
    budget: clean(body.budget, LIMITS.budget),
    message: clean(body.message, LIMITS.message),
  };

  const errors = validate(values);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please check the submitted fields.', fields: errors });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    return res.status(503).json({ error: 'Email delivery is not configured on the server.' });
  }

  const lines = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    values.projectType ? `Project type: ${values.projectType}` : '',
    values.budget ? `Budget: ${values.budget}` : '',
    '',
    values.message,
  ].filter((line) => line !== '');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: values.email,
        subject: `[AT Tech] ${values.subject}`,
        text: lines.join('\n'),
      }),
    });

    if (!response.ok) {
      console.error('Contact email rejected', response.status);
      return res.status(502).json({ error: 'The email service rejected the message.' });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact delivery failed', error);
    return res.status(500).json({ error: 'The message could not be delivered.' });
  }
}
