import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../_lib/admin.js';
import {
  countByProject,
  dailyCounts,
  mostDownloaded,
  monthlyCounts,
  startOfUtcDay,
  startOfUtcMonth,
  type DownloadRow,
} from '../_lib/analytics.js';
import { sendData, sendError } from '../_lib/http.js';

/** GET /api/admin/stats - real aggregates for the dashboard. */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const context = await prepareAdmin(req, res, 'GET');
  if (!context) return;
  const { supabase } = context;

  const now = new Date();
  const dayStart = startOfUtcDay(now).toISOString();
  const monthStart = startOfUtcMonth(now).toISOString();
  const yearAgo = new Date(now);
  yearAgo.setUTCFullYear(now.getUTCFullYear() - 1);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();

  const [
    downloadsTotal,
    downloadsToday,
    downloadsMonth,
    messagesTotal,
    messagesUnread,
    visitsTotal,
    downloadRows,
    messageTrendRows,
    recentDownloads,
    recentMessages,
  ] = await Promise.all([
    supabase.from('project_downloads').select('*', { count: 'exact', head: true }),
    supabase
      .from('project_downloads')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', dayStart),
    supabase
      .from('project_downloads')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', monthStart),
    supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false),
    supabase.from('page_views').select('*', { count: 'exact', head: true }),
    supabase
      .from('project_downloads')
      .select('project_slug, project_name, created_at, status')
      .gte('created_at', yearAgo.toISOString())
      .order('created_at', { ascending: false })
      .limit(10000),
    supabase
      .from('contact_messages')
      .select('created_at')
      .gte('created_at', twoWeeksAgo)
      .limit(10000),
    supabase
      .from('project_downloads')
      .select('project_slug, project_name, created_at, status')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('contact_messages')
      .select('id, name, subject, created_at, email_status')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const failure = [
    downloadsTotal,
    downloadsToday,
    downloadsMonth,
    messagesTotal,
    messagesUnread,
    visitsTotal,
    downloadRows,
    messageTrendRows,
    recentDownloads,
    recentMessages,
  ].find((result) => result.error);

  if (failure?.error) {
    console.error('Dashboard stats query failed', failure.error);
    sendError(res, 500, 'database_error', 'Dashboard statistics could not be loaded.');
    return;
  }

  const rows = (downloadRows.data ?? []) as DownloadRow[];
  const messageRows = (messageTrendRows.data ?? []) as Array<{ created_at: string }>;

  const recentActivity = [
    ...(recentDownloads.data ?? []).map((row) => ({
      type: 'download' as const,
      title: String(row.project_name),
      detail: 'ZIP download initiated',
      createdAt: String(row.created_at),
    })),
    ...(recentMessages.data ?? []).map((row) => ({
      type: 'message' as const,
      title: String(row.subject),
      detail: `${String(row.name)} - email ${String(row.email_status)}`,
      createdAt: String(row.created_at),
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8);

  sendData(res, 200, {
    totals: {
      downloads: downloadsTotal.count ?? 0,
      downloadsToday: downloadsToday.count ?? 0,
      downloadsThisMonth: downloadsMonth.count ?? 0,
      messages: messagesTotal.count ?? 0,
      unreadMessages: messagesUnread.count ?? 0,
      visits: visitsTotal.count ?? 0,
      mostDownloadedProject: mostDownloaded(rows),
    },
    charts: {
      downloadsDaily: dailyCounts(rows, 14, now),
      downloadsMonthly: monthlyCounts(rows, 6, now),
      downloadsByProject: countByProject(rows),
      messagesDaily: dailyCounts(messageRows, 14, now),
    },
    recent: recentActivity,
  });
}
