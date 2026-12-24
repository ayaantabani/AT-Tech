import { CalendarDays, CalendarRange, Download, Eye, Mail, MailOpen, Trophy } from 'lucide-react';
import {
  BarChart,
  ErrorBlock,
  LoadingBlock,
  SectionTitle,
  StatCard,
} from '../components';
import { formatDateTime, formatDayLabel, formatMonthLabel, formatNumber } from '../lib/format';
import type { DashboardStats } from '../lib/types';
import { useAdminData } from '../lib/useAdminData';

export function OverviewPage() {
  const { state, reload } = useAdminData<DashboardStats>('/api/admin/stats');

  if (state.status === 'loading') return <LoadingBlock label="Loading dashboard…" />;
  if (state.status === 'error') return <ErrorBlock message={state.message} onRetry={reload} />;

  const { totals, charts, recent } = state.data;

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Overview"
        description="Live counts from the Supabase database - no sample values."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total project downloads"
          value={formatNumber(totals.downloads)}
          icon={Download}
        />
        <StatCard
          label="Downloads today"
          value={formatNumber(totals.downloadsToday)}
          hint="UTC day"
          icon={CalendarDays}
        />
        <StatCard
          label="Downloads this month"
          value={formatNumber(totals.downloadsThisMonth)}
          hint="UTC month"
          icon={CalendarRange}
        />
        <StatCard
          label="Contact messages"
          value={formatNumber(totals.messages)}
          icon={Mail}
        />
        <StatCard
          label="Unread messages"
          value={formatNumber(totals.unreadMessages)}
          icon={MailOpen}
        />
        <StatCard
          label="Website visits"
          value={formatNumber(totals.visits)}
          hint="Recorded page views"
          icon={Eye}
        />
        <StatCard
          label="Most downloaded project"
          value={totals.mostDownloadedProject?.name ?? 'None yet'}
          hint={
            totals.mostDownloadedProject
              ? `${formatNumber(totals.mostDownloadedProject.count)} download events`
              : 'No download events recorded'
          }
          icon={Trophy}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart
          title="Daily downloads - 14 days"
          data={charts.downloadsDaily}
          formatLabel={formatDayLabel}
        />
        <BarChart
          title="Monthly downloads - 6 months"
          data={charts.downloadsMonthly}
          formatLabel={formatMonthLabel}
        />
        <BarChart
          title="Downloads by project - 12 months"
          data={charts.downloadsByProject.map((project) => ({
            label: project.name,
            count: project.count,
          }))}
        />
        <BarChart
          title="Contact messages - 14 days"
          data={charts.messagesDaily}
          formatLabel={formatDayLabel}
        />
      </div>

      <section className="rounded-card border border-line bg-panel p-5 shadow-soft sm:p-6">
        <h3 className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          Recent activity
        </h3>
        {recent.length === 0 ? (
          <p className="mt-4 text-xs text-muted">No activity recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line/70">
            {recent.map((item) => (
              <li
                key={`${item.type}-${item.createdAt}-${item.title}`}
                className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                    {item.type === 'download' ? (
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-content">{item.title}</p>
                    <p className="text-[11px] text-muted">{item.detail}</p>
                  </div>
                </div>
                <span className="pl-10 font-mono text-[10px] text-muted/80 sm:pl-0">
                  {formatDateTime(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
