import { useMemo, useState } from 'react';
import { Clock, Download, FileDown, FolderGit2, Inbox, Trophy } from 'lucide-react';
import {
  Badge,
  BarChart,
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  SectionTitle,
  StatCard,
} from '../components';
import { adminDownloadCsv, saveBlob } from '../lib/api';
import { formatDate, formatDayLabel, formatMonthLabel, formatNumber } from '../lib/format';
import type { DownloadsResponse } from '../lib/types';
import { useAdminData } from '../lib/useAdminData';
import { publicProjects } from '../../config/projects';
import { Button } from '../../components/ui/Button';

interface DownloadFilters {
  project: string;
  from: string;
  to: string;
}

const EMPTY_FILTERS: DownloadFilters = { project: 'all', from: '', to: '' };

const DOWNLOADABLE_PROJECTS = publicProjects.filter((project) => project.download);

function buildParams(filters: DownloadFilters, page?: number): string {
  const params = new URLSearchParams();
  if (page) {
    params.set('page', String(page));
    params.set('pageSize', '20');
  }
  if (filters.project !== 'all') params.set('project', filters.project);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  return params.toString();
}

export function DownloadsPage() {
  const [filters, setFilters] = useState<DownloadFilters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<DownloadFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const query = useMemo(() => buildParams(filters, page), [filters, page]);
  const { state, reload } = useAdminData<DownloadsResponse>(`/api/admin/downloads?${query}`);

  const applyFilters = () => {
    setFilters(draft);
    setPage(1);
  };

  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const exportCsv = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const { blob, filename } = await adminDownloadCsv(
        `/api/admin/downloads/export?${buildParams(filters)}`,
      );
      saveBlob(blob, filename);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'The export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Downloads"
        description="ZIP download events. A recorded event means the download link was clicked - GitHub serves the file, so completion cannot be measured here."
        action={
          <Button variant="secondary" size="sm" loading={exporting} onClick={() => void exportCsv()}>
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </Button>
        }
      />

      {exportError ? (
        <p role="alert" className="rounded-btn border border-danger/25 bg-danger/[0.06] px-4 py-3 text-xs text-danger">
          {exportError}
        </p>
      ) : null}

      <div className="grid gap-3 rounded-card border border-line bg-panel p-4 shadow-soft sm:grid-cols-[1fr_auto_auto_auto]">
        <select
          className="field"
          aria-label="Project filter"
          value={draft.project}
          onChange={(event) => setDraft({ ...draft, project: event.target.value })}
        >
          <option value="all">All projects</option>
          {DOWNLOADABLE_PROJECTS.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="field"
          aria-label="From date"
          value={draft.from}
          onChange={(event) => setDraft({ ...draft, from: event.target.value })}
        />
        <input
          type="date"
          className="field"
          aria-label="To date"
          value={draft.to}
          onChange={(event) => setDraft({ ...draft, to: event.target.value })}
        />
        <div className="flex gap-2">
          <Button size="md" onClick={applyFilters}>
            Apply
          </Button>
          <Button variant="ghost" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </div>

      {state.status === 'loading' ? <LoadingBlock label="Loading downloads…" /> : null}
      {state.status === 'error' ? (
        <ErrorBlock message={state.message} onRetry={reload} />
      ) : null}

      {state.status === 'ready' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Download events"
              value={formatNumber(state.data.summary.total)}
              hint="Selected range"
              icon={Download}
            />
            <StatCard
              label="Most popular project"
              value={state.data.summary.mostPopular?.name ?? 'None yet'}
              hint={
                state.data.summary.mostPopular
                  ? `${formatNumber(state.data.summary.mostPopular.count)} events`
                  : 'No events in this range'
              }
              icon={Trophy}
            />
            <StatCard
              label="Projects with downloads"
              value={state.data.summary.byProject.length}
              icon={FolderGit2}
            />
            <StatCard
              label="Latest event"
              value={
                state.data.downloads[0]
                  ? formatDate(state.data.downloads[0].created_at)
                  : 'None yet'
              }
              icon={Clock}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <BarChart
              title="Daily"
              data={state.data.summary.daily}
              formatLabel={formatDayLabel}
            />
            <BarChart
              title="Weekly"
              data={state.data.summary.weekly}
              formatLabel={formatDayLabel}
            />
            <BarChart
              title="Monthly"
              data={state.data.summary.monthly}
              formatLabel={formatMonthLabel}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <BarChart
              title="By project"
              data={state.data.summary.byProject.map((project) => ({
                label: project.name,
                count: project.count,
              }))}
            />

            {state.data.downloads.length === 0 ? (
              <EmptyState
                title="No downloads recorded"
                description="Events appear when visitors click a project ZIP download. Try another date range."
                icon={Inbox}
              />
            ) : (
              <div className="overflow-x-auto rounded-card border border-line bg-panel shadow-soft">
                <table className="w-full text-left text-[13px]">
                  <caption className="sr-only">Download events</caption>
                  <thead className="border-b border-line bg-raised/70 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3">Project</th>
                      <th scope="col" className="px-4 py-3">Date</th>
                      <th scope="col" className="px-4 py-3">Time</th>
                      <th scope="col" className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {state.data.downloads.map((row) => (
                      <tr key={row.id} className="transition-colors hover:bg-raised/50">
                        <td className="px-4 py-3 font-medium">{row.project_name}</td>
                        <td className="px-4 py-3 text-muted">{row.created_at.slice(0, 10)}</td>
                        <td className="px-4 py-3 font-mono text-[11px] text-muted">
                          {row.created_at.slice(11, 19)} UTC
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={row.status === 'initiated' ? 'accent' : 'danger'}>
                            {row.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {state.data.pagination.page} of {state.data.pagination.totalPages} ·{' '}
              {state.data.pagination.total} events
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= state.data.pagination.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
