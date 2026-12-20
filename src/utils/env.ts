const rawApiBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

/** Public base URL of the Vercel backend, without a trailing slash. */
export const apiBaseUrl = rawApiBase.replace(/\/+$/, '');

/**
 * Contact delivery endpoint.
 * - `VITE_CONTACT_ENDPOINT` wins when explicitly set.
 * - Otherwise the backend contact route is used when an API base exists.
 * - Otherwise the form falls back to the mailto draft (GitHub Pages default).
 */
export const contactEndpoint =
  (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim() ||
  (apiBaseUrl ? `${apiBaseUrl}/api/contact` : '');

export const isContactEndpointConfigured = contactEndpoint.length > 0;
