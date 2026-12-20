import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../../_lib/admin.js';
import { summarizeDownloads, type DownloadRow } from '../../_lib/analytics.js';
import { queryString, sendData, sendError } from '../../_lib/http.js';
import { TRACKED_PROJECT_SLUGS } from '../../_lib/projects.js';
import { parseDateRange, parsePagination } from '../../_lib/validation.js';

/** GET /api/admin/downloads - filtered events plus aggregated statistics. */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const context = await prepareAdmin(req, res, 'GET');
  if (!context) return;
  const { supabase } = context;

  const project = queryString(req.query.project);
  if (project && !TRACKED_PROJECT_SLUGS.includes(project)) {
    sendError(res, 400, 'invalid_filter', 'Unknown project filter.');
    return;
  }

  const range = parseDateRange(
    queryString(req.query.from),
    queryString(req.query.to),
    new Date(),
    30,
  );
  if ('error' in range) {
    sendError(res, 400, 'invalid_range', range.error);
    return;
  }

  const pagination = parsePagination(req.query.page, req.query.pageSize, 100);

  let listQuery = supabase
    .from('project_downloads')
    .select('id, project_slug, project_name, status, created_at', { count: 'exact' })
    .gte('created_at', range.fromIso)
    .lte('created_at', range.toIso)
    .order('created_at', { ascending: false })
    .range(pagination.from, pagination.to);

  let summaryQuery = supabase
    .from('project_downloads')
    .select('project_slug, project_name, status, created_at')
    .gte('created_at', range.fromIso)
    .lte('created_at', range.toIso)
    .order('created_at', { ascending: false })
    .limit(10000);

  if (project) {
    listQuery = listQuery.eq('project_slug', project);
    summaryQuery = summaryQuery.eq('project_slug', project);
  }

  const [list, summaryRows] = await Promise.all([listQuery, summaryQuery]);

  if (list.error || summaryRows.error) {
    console.error('Downloads query failed', list.error ?? summaryRows.error);
    sendError(res, 500, 'database_error', 'Download statistics could not be loaded.');
    return;
  }

  const total = list.count ?? 0;
  sendData(res, 200, {
    downloads: list.data ?? [],
    summary: summarizeDownloads((summaryRows.data ?? []) as DownloadRow[]),
    pagination: {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pagination.pageSize)),
    },
    filters: { project: project || 'all', from: range.fromIso, to: range.toIso },
  });
}
