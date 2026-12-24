import { Activity, Eye, Mail, Users } from 'lucide-react';
import {
  BarChart,
  ErrorBlock,
  LoadingBlock,
  SectionTitle,
  StatCard,
} from '../components';
import { formatDayLabel, formatMonthLabel, formatNumber } from '../lib/format';
import type { AnalyticsResponse } from '../lib/types';
import { useAdminData } from '../lib/useAdminData';

export function AnalyticsPage() {
  const { state, reload } = useAdminData<AnalyticsResponse>('/api/admin/analytics');

  if (state.status === 'loading') return <LoadingBlock label="Loading analytics…" />;
  if (state.status === 'error') return <ErrorBlock message={state.message} onRetry={reload} />;

  const data = state.data;

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Analytics"
        description="First-party, privacy-conscious traffic data. Admin, 404, and test paths are excluded. No fingerprinting, no raw IP addresses, no personal data."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total visits"
          value={formatNumber(data.totalVisits)}
          hint="All recorded page views"
          icon={Eye}
        />
        <StatCard
          label="Sessions (90 days)"
          value={formatNumber(data.sessionsLast90Days)}
          hint="Random per-tab session ids"
          icon={Users}
        />
        <StatCard
          label="Contact submissions"
          value={formatNumber(data.contactSubmissions)}
          icon={Mail}
        />
        <StatCard
          label="Tracked pages (90 days)"
          value={formatNumber(data.popularPages.length)}
          hint="Distinct paths in the top list"
          icon={Activity}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart title="Popular pages - 90 days" data={data.popularPages} />
        <BarChart title="Project page popularity - 90 days" data={data.projectPages} />
        <BarChart
          title="Daily activity - 14 days"
          data={data.daily}
          formatLabel={formatDayLabel}
        />
        <BarChart
          title="Monthly activity - 6 months"
          data={data.monthly}
          formatLabel={formatMonthLabel}
        />
      </div>

      <p className="rounded-card border border-line bg-panel/60 p-4 text-[11px] leading-relaxed text-muted shadow-soft">
        Privacy notice: this portfolio records anonymous page views, project page views, and ZIP
        download events. It stores a random per-tab session id, the requested path, and a
        timestamp. It does not store IP addresses, names, email addresses, or precise locations,
        and it does not use fingerprinting. Contact messages are stored only when you submit the
        contact form.
      </p>
    </div>
  );
}
