import { describe, expect, it } from 'vitest';
import {
  bucketByDay,
  bucketByMonth,
  bucketByWeek,
  countByProject,
  dailyCounts,
  monthlyCounts,
  mostDownloaded,
  summarizeDownloads,
  type DownloadRow,
} from '../api/_lib/analytics';

const now = new Date('2026-12-17T12:00:00.000Z');

function download(createdAt: string, slug = 'earthscape', name = 'EarthScape Climate Agency'): DownloadRow {
  return { created_at: createdAt, project_slug: slug, project_name: name, status: 'initiated' };
}

describe('time series helpers', () => {
  it('zero-fills daily buckets', () => {
    const rows = [download('2026-12-17T08:00:00Z'), download('2026-12-17T09:00:00Z'), download('2026-12-15T09:00:00Z')];
    const buckets = dailyCounts(rows, 3, now);
    expect(buckets).toEqual([
      { label: '2026-12-15', count: 1 },
      { label: '2026-12-16', count: 0 },
      { label: '2026-12-17', count: 2 },
    ]);
  });

  it('zero-fills monthly buckets', () => {
    const rows = [download('2026-10-02T08:00:00Z'), download('2026-12-01T08:00:00Z'), download('2026-12-02T08:00:00Z')];
    expect(monthlyCounts(rows, 3, now)).toEqual([
      { label: '2026-10', count: 1 },
      { label: '2026-11', count: 0 },
      { label: '2026-12', count: 2 },
    ]);
  });

  it('groups only days that contain events', () => {
    const rows = [download('2026-12-17T08:00:00Z'), download('2026-12-17T10:00:00Z'), download('2026-12-14T10:00:00Z')];
    expect(bucketByDay(rows)).toEqual([
      { label: '2026-12-14', count: 1 },
      { label: '2026-12-17', count: 2 },
    ]);
  });

  it('starts weeks on Monday', () => {
    const rows = [download('2026-12-17T08:00:00Z'), download('2026-12-14T08:00:00Z'), download('2026-12-13T08:00:00Z')];
    expect(bucketByWeek(rows)).toEqual([
      { label: '2026-12-07', count: 1 },
      { label: '2026-12-14', count: 2 },
    ]);
  });

  it('groups months that contain events', () => {
    const rows = [download('2026-11-17T08:00:00Z'), download('2026-12-01T08:00:00Z'), download('2026-12-02T08:00:00Z')];
    expect(bucketByMonth(rows)).toEqual([
      { label: '2026-11', count: 1 },
      { label: '2026-12', count: 2 },
    ]);
  });
});

describe('project aggregation', () => {
  const rows = [
    download('2026-12-17T08:00:00Z', 'earthscape', 'EarthScape Climate Agency'),
    download('2026-12-16T08:00:00Z', 'plantpal', 'PlantPal'),
    download('2026-12-15T08:00:00Z', 'earthscape', 'EarthScape Climate Agency'),
  ];

  it('counts and sorts by project', () => {
    expect(countByProject(rows)).toEqual([
      { slug: 'earthscape', name: 'EarthScape Climate Agency', count: 2 },
      { slug: 'plantpal', name: 'PlantPal', count: 1 },
    ]);
  });

  it('returns the most downloaded project', () => {
    expect(mostDownloaded(rows)?.slug).toBe('earthscape');
    expect(mostDownloaded([])).toBeNull();
  });

  it('builds a full summary with an empty state', () => {
    const summary = summarizeDownloads(rows);
    expect(summary.total).toBe(3);
    expect(summary.mostPopular?.count).toBe(2);
    expect(summary.byProject).toHaveLength(2);

    const empty = summarizeDownloads([]);
    expect(empty).toMatchObject({ total: 0, byProject: [], mostPopular: null });
    expect(empty.daily).toEqual([]);
  });
});
