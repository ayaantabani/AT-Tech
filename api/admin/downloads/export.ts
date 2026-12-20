import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../../_lib/admin.js';
import { toCsv } from '../../_lib/csv.js';
import { queryString, sendError } from '../../_lib/http.js';
import { TRACKED_PROJECT_SLUGS } from '../../_lib/projects.js';
import { parseDateRange } from '../../_lib/validation.js';

/** GET /api/admin/downloads/export - CSV of the filtered download events. */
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

  let query = supabase
    .from('project_downloads')
    .select('project_slug, project_name, status, created_at')
    .gte('created_at', range.fromIso)
    .lte('created_at', range.toIso)
    .order('created_at', { ascending: true })
    .limit(10000);

  if (project) query = query.eq('project_slug', project);

  const { data, error } = await query;
  if (error) {
    console.error('Download export failed', error);
    sendError(res, 500, 'database_error', 'The export could not be generated.');
    return;
  }

  const rows = (data ?? []).map((row) => {
    const createdAt = String(row.created_at);
    return [
      createdAt.slice(0, 10),
      `${createdAt.slice(11, 19)} UTC`,
      String(row.project_name),
      String(row.project_slug),
      String(row.status),
    ];
  });

  const csv = toCsv(['Date', 'Time', 'Project', 'Project slug', 'Status'], rows);
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="at-tech-downloads-${stamp}.csv"`);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(csv);
}
