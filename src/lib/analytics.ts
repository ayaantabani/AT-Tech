const SESSION_KEY = 'at-tech-session';
const PROJECT_PATH = /^\/projects\/([a-z0-9-]+)\/?$/;

/** Real project slugs from src/config/projects.ts (kept inline to avoid
 * pulling project images into the analytics bundle). */
const PROJECT_SLUGS = new Set([
  'earthscape',
  'physiolens',
  'karnel-travel-guide',
  'plantpal',
  'at-tech-portfolio',
]);

/** Public routes that exist in src/App.tsx. Anything else is a 404/test
 * path (e.g. /projects/admin, /projects/this-page-does-not-exist) and must
 * not pollute analytics. Admin paths are never tracked. */
const KNOWN_PATHS = new Set([
  '/',
  '/about',
  '/skills',
  '/services',
  '/projects',
  '/contact',
]);

export function isTrackablePath(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path === '/admin' || path.startsWith('/admin/')) return false;
  if (KNOWN_PATHS.has(path)) return true;
  const slug = PROJECT_PATH.exec(path)?.[1];
  return slug !== undefined && PROJECT_SLUGS.has(slug);
}

let lastTrackedPath = '';
let lastTrackedAt = 0;

function getApiBase(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
}

export function isAnalyticsConfigured(): boolean {
  // Empty VITE_API_BASE_URL means "same origin" (see .env.example): the
  // /api/track/* functions are served by the same Vercel deployment, so
  // analytics is always configured. Treating empty as disabled silently
  // stopped all page-view/download recording in production.
  return true;
}

/** Random per-tab id. It is not linked to any person or device. */
export function getSessionId(): string | null {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return null;
  }
}

function send(path: string, payload: Record<string, unknown>): void {
  const base = getApiBase();
  // Empty base = same origin: post to the relative /api/track/* path.
  const url = `${base}${path}`;
  const body = JSON.stringify(payload);

  try {
    // sendBeacon survives page navigation and avoids a preflight when sent as text.
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    /* Fall through to fetch. */
  }

  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      mode: 'cors',
    }).catch(() => undefined);
  } catch {
    /* Analytics must never break the page. */
  }
}

export function trackPageView(pathname: string): void {
  if (!isTrackablePath(pathname)) return;
  const now = Date.now();
  if (pathname === lastTrackedPath && now - lastTrackedAt < 1000) return;
  lastTrackedPath = pathname;
  lastTrackedAt = now;

  const sessionId = getSessionId();
  const projectSlug = PROJECT_PATH.exec(pathname)?.[1];
  send('/api/track/pageview', {
    path: pathname,
    ...(projectSlug ? { projectSlug } : {}),
    ...(sessionId ? { sessionId } : {}),
  });
}

export function trackDownload(project: { slug: string; name: string }): void {
  const sessionId = getSessionId();
  send('/api/track/download', {
    projectSlug: project.slug,
    ...(sessionId ? { sessionId } : {}),
  });
}
