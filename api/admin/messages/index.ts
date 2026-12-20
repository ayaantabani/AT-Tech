import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../../_lib/admin.js';
import { queryString, sendData, sendError } from '../../_lib/http.js';
import {
  parseDateRange,
  parsePagination,
  sanitizeSearch,
} from '../../_lib/validation.js';

const STATUS_FILTERS: Record<string, { column: string; value: string | boolean }> = {
  unread: { column: 'is_read', value: false },
  read: { column: 'is_read', value: true },
  email_sent: { column: 'email_status', value: 'sent' },
  email_failed: { column: 'email_status', value: 'failed' },
};

/** GET /api/admin/messages - paginated, filtered message list. */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const context = await prepareAdmin(req, res, 'GET');
  if (!context) return;
  const { supabase } = context;

  const status = queryString(req.query.status) || 'all';
  if (status !== 'all' && !STATUS_FILTERS[status]) {
    sendError(res, 400, 'invalid_filter', 'Unknown message status filter.');
    return;
  }

  const range = parseDateRange(
    queryString(req.query.from),
    queryString(req.query.to),
    new Date(),
    365,
  );
  if ('error' in range) {
    sendError(res, 400, 'invalid_range', range.error);
    return;
  }

  const pagination = parsePagination(req.query.page, req.query.pageSize, 50);
  const search = sanitizeSearch(queryString(req.query.search));

  let query = supabase
    .from('contact_messages')
    .select('*', { count: 'exact' })
    .gte('created_at', range.fromIso)
    .lte('created_at', range.toIso)
    .order('created_at', { ascending: false })
    .range(pagination.from, pagination.to);

  const filter = STATUS_FILTERS[status];
  if (filter) query = query.eq(filter.column, filter.value);

  if (search) {
    query = query.or(`name.ilike.%${search}%,subject.ilike.%${search}%`);
  }

  const { data, count, error } = await query;
  if (error) {
    console.error('Messages query failed', error);
    sendError(res, 500, 'database_error', 'Messages could not be loaded.');
    return;
  }

  const total = count ?? 0;
  sendData(res, 200, {
    messages: data ?? [],
    pagination: {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pagination.pageSize)),
    },
    filters: { status, search, from: range.fromIso, to: range.toIso },
  });
}
