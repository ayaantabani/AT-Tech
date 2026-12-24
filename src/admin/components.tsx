import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, Inbox } from 'lucide-react';
import type { Bucket } from './lib/types';
import { Button } from '../components/ui/Button';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { cn } from '../utils/cn';

export function SectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span aria-hidden="true" className="mb-3 block h-1 w-10 rounded-full bg-accent" />
        <h2 className="font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.025em]">
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="group relative overflow-hidden rounded-card border border-line bg-panel p-5 shadow-soft transition-colors hover:border-accent/35">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent/70 via-accent/25 to-transparent"
      />
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {label}
        </p>
        {Icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 break-words font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.03em]">
        {value}
      </p>
      {hint ? <p className="mt-2 text-[11px] leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

export type BadgeTone = 'muted' | 'accent' | 'warning' | 'danger';

const badgeTones: Record<BadgeTone, string> = {
  muted: 'border-line bg-raised text-muted',
  accent: 'border-accent/25 bg-accent/10 text-accent',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  danger: 'border-danger/25 bg-danger/10 text-danger',
};

export function Badge({ children, tone = 'muted' }: { children: ReactNode; tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.12em]',
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function BarChart({
  title,
  data,
  emptyLabel = 'No data yet.',
  formatLabel,
}: {
  title: string;
  data: Bucket[];
  emptyLabel?: string;
  formatLabel?: (label: string) => string;
}) {
  const max = Math.max(1, ...data.map((item) => item.count));
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <figure className="rounded-card border border-line bg-panel p-5 shadow-soft">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {title}
        </span>
        {data.length > 0 ? (
          <span className="rounded-full border border-line bg-raised px-2 py-0.5 font-mono text-[10px] text-muted">
            Total {total}
          </span>
        ) : null}
      </figcaption>
      {data.length === 0 ? (
        <p className="mt-4 text-xs text-muted">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {data.map((item) => (
            <li
              key={item.label}
              className="grid grid-cols-[minmax(72px,auto)_1fr_auto] items-center gap-3 rounded-btn px-2 py-1.5 text-[11.5px] transition-colors hover:bg-raised/70"
            >
              <span className="truncate font-mono text-muted">
                {formatLabel ? formatLabel(item.label) : item.label}
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-raised" aria-hidden="true">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-accent/70 to-accent transition-[width] duration-500"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
              </span>
              <span className="min-w-6 text-right font-mono text-content">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-panel/60 px-6 py-14 text-center shadow-soft">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
    </div>
  );
}

export function LoadingBlock({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-panel p-6 text-sm text-muted shadow-soft">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent"
        aria-hidden="true"
      />
      {label}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-card border border-danger/25 bg-danger/[0.06] p-5">
      <p className="flex items-start gap-2.5 text-sm text-content">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
        {message}
      </p>
      {onRetry ? (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(open, panelRef, onCancel);
  useLockBodyScroll(open);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        tabIndex={-1}
        className="relative w-full rounded-t-[22px] border border-line bg-panel p-6 shadow-lift sm:max-w-md sm:rounded-[22px]"
      >
        <h2 id="confirm-title" className="font-display text-xl font-medium tracking-[-0.02em]">
          {title}
        </h2>
        <p id="confirm-description" className="mt-2 text-sm leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfigNotice() {
  return (
    <div className="mx-auto w-full max-w-xl rounded-card border border-line bg-panel p-6 shadow-soft sm:p-8">
      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">AT Tech</p>
      <h1 className="mt-3 font-display text-2xl font-medium tracking-[-0.025em]">
        Admin dashboard needs configuration
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Set these public frontend variables to enable the dashboard:
      </p>
      <ul className="mt-4 space-y-1.5 font-mono text-[12px] text-content/85">
        <li>VITE_SUPABASE_URL</li>
        <li>VITE_SUPABASE_ANON_KEY</li>
        <li>VITE_API_BASE_URL</li>
      </ul>
      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        Server secrets (service role key, Resend key) belong only in the Vercel environment.
        Setup instructions live in <code className="font-mono">supabase/README.md</code>.
      </p>
    </div>
  );
}
