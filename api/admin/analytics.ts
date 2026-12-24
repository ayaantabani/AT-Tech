import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../_lib/admin.js';
import { dailyCounts, monthlyCounts } from '../_lib/analytics.js';
import { sendData, sendError } from '../_lib/http.js';

interface PageViewRow {
  path: string;
  project_slug: string | null;
  session_id: string | null;
  created_at: string;
}

/** Real project slugs (src/config/projects.ts). Unknown slugs such as
 * "admin" or "this-page-does-not-exist" are 404/test traffic. */
const PROJECT_SLUGS = new Set([
  'earthscape',
  'physiolens',
  'karnel-travel-guide',
  'plantpal',
  'at-tech-portfolio',
]);

const KNOWN_PATHS = new Set(['/', '/about', '/skills', '/services', '/projects', '/contact']);

function isCountablePageView(row: PageViewRow): boolean {
  const path = row.path.length > 1 ? row.path.replace(/\/+$/, '') : row.path;
  if (path === '/admin' || path.startsWith('/admin/')) return false;
  if (KNOWN_PATHS.has(path)) return true;
  const slug = /^\/projects\/([a-z0-9-]+)$/.exec(path)?.[1];
  return slug !== undefined && PROJECT_SLUGS.has(slug);
}

function topEntries(counts: Map<string, number>, limit: number): Array<{ label: string; count: number }> {
  return Array.from(counts, ([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** GET /api/admin/analytics - first-party, privacy-conscious traffic data. */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const context = await prepareAdmin(req, res, 'GET');
  if (!context) return;
  const { supabase } = context;

  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();

  const [visits, rows, messages] = await Promise.all([
    supabase.from('page_views').select('*', { count: 'exact', head: true }),
    supabase
      .from('page_views')
      .select('path, project_slug, session_id, created_at')
      .gte('created_at', ninetyDaysAgo)
      .order('created_at', { ascending: false })
      .limit(20000),
    supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
  ]);

  const failure = [visits, rows, messages].find((result) => result.error);
  if (failure?.error) {
    console.error('Analytics query failed', failure.error);
    sendError(res, 500, 'database_error', 'Analytics could not be loaded.');
    return;
  }

  const data = ((rows.data ?? []) as PageViewRow[]).filter(isCountablePageView);
  const pathCounts = new Map<string, number>();
  const projectCounts = new Map<string, number>();
  const sessions = new Set<string>();

  for (const row of data) {
    pathCounts.set(row.path, (pathCounts.get(row.path) ?? 0) + 1);
    if (row.project_slug && PROJECT_SLUGS.has(row.project_slug)) {
      projectCounts.set(row.project_slug, (projectCounts.get(row.project_slug) ?? 0) + 1);
    }
    if (row.session_id) sessions.add(row.session_id);
  }

  sendData(res, 200, {
    totalVisits: visits.count ?? 0,
    contactSubmissions: messages.count ?? 0,
    sessionsLast90Days: sessions.size,
    popularPages: topEntries(pathCounts, 10),
    projectPages: topEntries(projectCounts, 10),
    daily: dailyCounts(data, 14),
    monthly: monthlyCounts(data, 6),
  });
}
