import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  MailCheck,
  Send,
} from 'lucide-react';
import { site } from '../../config/site';
import { budgetOptions, projectTypes } from '../../config/contact';
import type { ContactErrors, ContactField, ContactValues } from '../../types';
import { Button } from '../ui/Button';
import { isContactEndpointConfigured, contactEndpoint } from '../../utils/env';
import { buildMailtoUrl, isPlaceholderEmail } from '../../utils/mailto';
import {
  CONTACT_LIMITS,
  firstErrorField,
  hasContactErrors,
  validateContact,
} from '../../utils/validation';
import { cn } from '../../utils/cn';

export interface ContactInquiry {
  subject: string;
  key: string;
  projectType?: string;
}

interface ContactFormProps {
  inquiry?: ContactInquiry | null;
  /** Optional override for tests or alternate hosting. Uses VITE_CONTACT_ENDPOINT by default. */
  endpoint?: string;
  /** Optional email override for tests. Uses the configured site email by default. */
  email?: string;
  /** Optional hook for tests; defaults to opening the visitor's email client. */
  onMailtoOpen?: (url: string) => void;
  /** Minimum time in ms between mount and an accepted submission (spam guard). */
  minSubmitDelayMs?: number;
}

// The inquiry key remounts the form with a prefilled subject when a service or
// project is selected, instead of synchronising props to state in an effect.

type FormStatus =
  | { kind: 'idle' }
  | { kind: 'success'; message: string }
  | { kind: 'stored'; message: string }
  | { kind: 'mailto'; mailtoUrl: string }
  | { kind: 'error'; message: string };

const initialValues = (subject = '', projectType = ''): ContactValues => ({
  name: '',
  email: '',
  subject,
  projectType,
  budget: '',
  message: '',
});

function fieldId(field: ContactField): string {
  return `contact-${field}`;
}

type ContactDelivery = 'sent' | 'stored';

/**
 * Reads the delivery status from the API payload. Returns null when the
 * response is OK but its body cannot be trusted, so the UI never claims more
 * than the API actually confirmed.
 */
function readContactDelivery(payload: unknown): ContactDelivery | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const data = (payload as { data?: unknown }).data;
  if (typeof data !== 'object' || data === null) return null;

  const { delivery, duplicate } = data as { delivery?: unknown; duplicate?: unknown };
  if (delivery === 'sent' || delivery === 'stored') return delivery;
  // A duplicate response means an earlier identical message is already stored.
  if (duplicate === true) return 'stored';
  return null;
}

export function ContactForm({
  inquiry = null,
  endpoint,
  email,
  onMailtoOpen,
  minSubmitDelayMs = 2500,
}: ContactFormProps) {
  const resolvedEndpoint = endpoint ?? contactEndpoint;
  const isEndpointConfigured =
    endpoint !== undefined ? endpoint.length > 0 : isContactEndpointConfigured;
  const resolvedEmail = email ?? site.contact.email;
  const emailIsPlaceholder = isPlaceholderEmail(resolvedEmail);

  const [values, setValues] = useState<ContactValues>(() => initialValues(inquiry?.subject, inquiry?.projectType));
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const openedAtRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    openedAtRef.current = Date.now();
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const updateField = (field: ContactField, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    if (status.kind !== 'idle') setStatus({ kind: 'idle' });
  };

  const validateOneField = (field: ContactField) => {
    const nextErrors = validateContact(values);
    setErrors((previous) => {
      const next = { ...previous };
      const message = nextErrors[field];
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    // Spam guard: a hidden field humans never fill. Automated submissions get
    // the same visible confirmation but nothing is sent anywhere.
    if (honeypot.trim().length > 0) {
      setStatus({
        kind: 'success',
        message: 'Your message has been submitted. Thanks for reaching out.',
      });
      setValues(initialValues());
      setErrors({});
      return;
    }

    const nextErrors = validateContact(values);
    setErrors(nextErrors);

    if (hasContactErrors(nextErrors)) {
      setStatus({
        kind: 'error',
        message: 'Please check the highlighted fields and try again.',
      });
      const firstInvalid = firstErrorField(nextErrors);
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    // Too fast to be a person typing: accept quietly without sending.
    const openedAt = openedAtRef.current;
    if (openedAt !== null && Date.now() - openedAt < minSubmitDelayMs) {
      setStatus({
        kind: 'success',
        message: 'Your message has been submitted. Thanks for reaching out.',
      });
      setValues(initialValues());
      setErrors({});
      return;
    }

    if (!resolvedEndpoint) {
      if (!resolvedEmail || emailIsPlaceholder) {
        setStatus({
          kind: 'error',
          message:
            'Messaging is not set up yet: the contact email has not been configured. Please try again later.',
        });
        return;
      }

      const mailtoUrl = buildMailtoUrl(resolvedEmail, values);
      setStatus({ kind: 'mailto', mailtoUrl });
      if (onMailtoOpen) onMailtoOpen(mailtoUrl);
      else window.location.href = mailtoUrl;
      return;
    }

    setIsSubmitting(true);
    setStatus({ kind: 'idle' });

    try {
      const response = await fetch(resolvedEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          projectType: values.projectType.trim(),
          budget: values.budget.trim(),
          message: values.message.trim(),
          _subject: `[AT Tech] ${values.subject.trim()}`,
          source: 'AT Tech portfolio',
        }),
      });

      if (!response.ok) {
        throw new Error(`Form submission failed with status ${response.status}.`);
      }

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      const delivery = readContactDelivery(payload);

      if (!mountedRef.current) return;

      if (delivery === 'sent') {
        setStatus({
          kind: 'success',
          message: 'Your message has been sent successfully. Thanks for reaching out.',
        });
      } else if (delivery === 'stored') {
        setStatus({
          kind: 'stored',
          message:
            'Your message was received and saved. Email delivery is currently unavailable, but your message is safely stored in our dashboard.',
        });
      } else {
        setStatus({
          kind: 'stored',
          message:
            'Your message was submitted, but the delivery status could not be confirmed. Please reach out directly if you do not hear back.',
        });
      }
      setValues(initialValues());
      setErrors({});
    } catch {
      if (!mountedRef.current) return;
      setStatus({
        kind: 'error',
        message:
          "Your message couldn't be sent right now. Please try again, or email directly using the link below.",
      });
    } finally {
      if (mountedRef.current) setIsSubmitting(false);
    }
  };

  const errorFor = (field: ContactField) => errors[field];
  const fallbackMailtoUrl =
    resolvedEmail && !emailIsPlaceholder ? buildMailtoUrl(resolvedEmail, values) : '';

  const errorText = (field: ContactField) =>
    errorFor(field) ? (
      <p id={`${fieldId(field)}-error`} className="mt-1.5 text-xs text-danger">
        {errorFor(field)}
      </p>
    ) : null;

  const selectClasses = (field: ContactField) =>
    cn('field appearance-none pr-9', errorFor(field) && 'field-invalid');

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot: hidden from people and assistive tech, tempting for bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={fieldId('name')}
            className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content"
          >
            Full name
            <span className="text-accent" aria-hidden="true">
              *
            </span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            id={fieldId('name')}
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name}
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            onBlur={() => validateOneField('name')}
            aria-invalid={errorFor('name') ? true : undefined}
            aria-describedby={errorFor('name') ? `${fieldId('name')}-error` : undefined}
            placeholder="Your name"
            className={cn('field', errorFor('name') && 'field-invalid')}
          />
          {errorText('name')}
        </div>

        <div>
          <label
            htmlFor={fieldId('email')}
            className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content"
          >
            Email
            <span className="text-accent" aria-hidden="true">
              *
            </span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            id={fieldId('email')}
            name="email"
            type="email"
            required
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            autoCapitalize="none"
            maxLength={CONTACT_LIMITS.email}
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            onBlur={() => validateOneField('email')}
            aria-invalid={errorFor('email') ? true : undefined}
            aria-describedby={errorFor('email') ? `${fieldId('email')}-error` : undefined}
            placeholder="you@example.com"
            className={cn('field', errorFor('email') && 'field-invalid')}
          />
          {errorText('email')}
        </div>
      </div>

      <div>
        <label
          htmlFor={fieldId('subject')}
          className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content"
        >
          Subject
          <span className="text-accent" aria-hidden="true">
            *
          </span>
          <span className="sr-only">(required)</span>
        </label>
        <input
          id={fieldId('subject')}
          name="subject"
          type="text"
          required
          maxLength={CONTACT_LIMITS.subject}
          value={values.subject}
          onChange={(event) => updateField('subject', event.target.value)}
          onBlur={() => validateOneField('subject')}
          aria-invalid={errorFor('subject') ? true : undefined}
          aria-describedby={errorFor('subject') ? `${fieldId('subject')}-error` : undefined}
          placeholder="What would you like to discuss?"
          className={cn('field', errorFor('subject') && 'field-invalid')}
        />
        {errorText('subject')}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={fieldId('projectType')}
            className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content"
          >
            Project or service type
            <span className="text-accent" aria-hidden="true">
              *
            </span>
            <span className="sr-only">(required)</span>
          </label>
          <select
            id={fieldId('projectType')}
            name="projectType"
            required
            value={values.projectType}
            onChange={(event) => updateField('projectType', event.target.value)}
            onBlur={() => validateOneField('projectType')}
            aria-invalid={errorFor('projectType') ? true : undefined}
            aria-describedby={
              errorFor('projectType') ? `${fieldId('projectType')}-error` : undefined
            }
            className={selectClasses('projectType')}
          >
            <option value="">Select a type</option>
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errorText('projectType')}
        </div>

        <div>
          <label
            htmlFor={fieldId('budget')}
            className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content"
          >
            Budget range
            <span className="text-[11px] font-normal text-muted">(optional)</span>
          </label>
          <select
            id={fieldId('budget')}
            name="budget"
            value={values.budget}
            onChange={(event) => updateField('budget', event.target.value)}
            onBlur={() => validateOneField('budget')}
            aria-invalid={errorFor('budget') ? true : undefined}
            aria-describedby={errorFor('budget') ? `${fieldId('budget')}-error` : undefined}
            className={selectClasses('budget')}
          >
            <option value="">No preference</option>
            {budgetOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errorText('budget')}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label
            htmlFor={fieldId('message')}
            className="flex items-center gap-1 text-[13px] font-medium text-content"
          >
            Message
            <span className="text-accent" aria-hidden="true">
              *
            </span>
            <span className="sr-only">(required)</span>
          </label>
          <span className="font-mono text-[10px] text-muted/70" aria-hidden="true">
            {values.message.length}/{CONTACT_LIMITS.message}
          </span>
        </div>
        <textarea
          id={fieldId('message')}
          name="message"
          required
          rows={6}
          maxLength={CONTACT_LIMITS.message}
          value={values.message}
          onChange={(event) => updateField('message', event.target.value)}
          onBlur={() => validateOneField('message')}
          aria-invalid={errorFor('message') ? true : undefined}
          aria-describedby={errorFor('message') ? `${fieldId('message')}-error` : undefined}
          placeholder="Tell me about your project, the problem you want to solve, or the role you have in mind."
          className={cn('field min-h-[140px] resize-y', errorFor('message') && 'field-invalid')}
        />
        {errorText('message')}
      </div>

      <div className="flex items-start gap-2 rounded-btn border border-line bg-canvas/50 px-3.5 py-3 text-[11px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" aria-hidden="true" />
        {isEndpointConfigured ? (
          <span>
            This form sends your message through a configured form service. Your details are
            validated in the browser first.
          </span>
        ) : (
          <span>
            No email backend is configured. Submitting opens a pre-filled draft in your email
            app - nothing is sent by this website.
          </span>
        )}
      </div>

      {emailIsPlaceholder ? (
        <p className="rounded-btn border border-warning/20 bg-warning/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-warning">
          The contact email is still a placeholder, so direct email delivery is unavailable
          until it is configured.
          {import.meta.env.DEV ? (
            <>
              {' '}
              Update <code className="font-mono">src/config/site.ts</code> before publishing.
            </>
          ) : null}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? 'Sending...' : 'Send message'}
          {!isSubmitting ? <Send className="h-4 w-4" aria-hidden="true" /> : null}
        </Button>
        <p className="text-[11px] leading-relaxed text-muted sm:max-w-[240px]">
          {isEndpointConfigured
            ? 'You will see confirmation once the service accepts the message.'
            : 'Your email app handles the final send.'}
        </p>
      </div>

      <div aria-live="polite">
        {status.kind === 'success' ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-btn border border-accent/25 bg-accent/[0.06] p-4"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-content">Message sent</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{status.message}</p>
            </div>
          </div>
        ) : null}

        {status.kind === 'stored' ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-btn border border-line bg-raised/60 p-4"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-content">Message saved</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{status.message}</p>
            </div>
          </div>
        ) : null}

        {status.kind === 'mailto' ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-btn border border-accent/25 bg-accent/[0.06] p-4"
          >
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-content">Email draft opened</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                This website did not send your message. Complete the send from your email app
                to reach {resolvedEmail}.
              </p>
              <a
                href={status.mailtoUrl}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
              >
                Open the email draft again
              </a>
            </div>
          </div>
        ) : null}

        {status.kind === 'error' ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-btn border border-danger/25 bg-danger/[0.06] p-4"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-content">Message not sent</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{status.message}</p>
              {fallbackMailtoUrl ? (
                <a
                  href={fallbackMailtoUrl}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
                >
                  Email directly instead
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}
