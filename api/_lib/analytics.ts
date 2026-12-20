export interface EventRow {
  created_at: string;
}

export interface DownloadRow extends EventRow {
  project_slug: string;
  project_name: string;
  status?: string;
}

export interface Bucket {
  label: string;
  count: number;
}

export interface ProjectCount {
  slug: string;
  name: string;
  count: number;
}

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function monthKey(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** Zero-filled daily buckets so empty states render as real zeros. */
export function dailyCounts(rows: EventRow[], days: number, now = new Date()): Bucket[] {
  const start = startOfUtcDay(now);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const buckets = new Map<string, number>();
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    buckets.set(dayKey(date), 0);
  }

  for (const row of rows) {
    const key = row.created_at.slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }

  return Array.from(buckets, ([label, count]) => ({ label, count }));
}

/** Zero-filled monthly buckets for the last `months` months. */
export function monthlyCounts(rows: EventRow[], months: number, now = new Date()): Bucket[] {
  const start = startOfUtcMonth(now);
  start.setUTCMonth(start.getUTCMonth() - (months - 1));

  const buckets = new Map<string, number>();
  for (let index = 0; index < months; index += 1) {
    const date = new Date(start);
    date.setUTCMonth(start.getUTCMonth() + index);
    buckets.set(monthKey(date), 0);
  }

  for (const row of rows) {
    const key = row.created_at.slice(0, 7);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }

  return Array.from(buckets, ([label, count]) => ({ label, count }));
}

/** Only the days that actually contain events, ascending. */
export function bucketByDay(rows: EventRow[]): Bucket[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = row.created_at.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

/** Only the weeks that actually contain events, ascending (week starts on Monday). */
export function bucketByWeek(rows: EventRow[]): Bucket[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const date = new Date(row.created_at);
    if (Number.isNaN(date.getTime())) continue;
    const day = (date.getUTCDay() + 6) % 7;
    const start = startOfUtcDay(date);
    start.setUTCDate(start.getUTCDate() - day);
    const key = dayKey(start);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

/** Only the months that actually contain events, ascending. */
export function bucketByMonth(rows: EventRow[]): Bucket[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = row.created_at.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a, b) =>
    a.label.localeCompare(b.label),
  );
}

export function countByProject(rows: DownloadRow[]): ProjectCount[] {
  const counts = new Map<string, ProjectCount>();
  for (const row of rows) {
    const existing = counts.get(row.project_slug);
    if (existing) existing.count += 1;
    else counts.set(row.project_slug, { slug: row.project_slug, name: row.project_name, count: 1 });
  }
  return Array.from(counts.values()).sort((a, b) => b.count - a.count);
}

export function mostDownloaded(rows: DownloadRow[]): ProjectCount | null {
  return countByProject(rows)[0] ?? null;
}

export interface DownloadSummary {
  total: number;
  byProject: ProjectCount[];
  daily: Bucket[];
  weekly: Bucket[];
  monthly: Bucket[];
  mostPopular: ProjectCount | null;
}

export function summarizeDownloads(rows: DownloadRow[]): DownloadSummary {
  return {
    total: rows.length,
    byProject: countByProject(rows),
    daily: bucketByDay(rows),
    weekly: bucketByWeek(rows),
    monthly: bucketByMonth(rows),
    mostPopular: mostDownloaded(rows),
  };
}
