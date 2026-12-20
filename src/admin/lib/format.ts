export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(date);
}

export function formatDayLabel(label: string): string {
  const parts = label.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : label;
}

export function formatMonthLabel(label: string): string {
  const [year, month] = label.split('-');
  if (!year || !month) return label;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  return new Intl.DateTimeFormat('en-GB', { month: 'short', year: '2-digit' }).format(date);
}

export function toDateInput(iso: string): string {
  return iso.slice(0, 10);
}
