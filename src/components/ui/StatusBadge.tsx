import type { ProjectStatus } from '../../types';
import { cn } from '../../utils/cn';

interface StatusBadgeProps {
  status: ProjectStatus;
  label: string;
  className?: string;
}

const statusStyles: Record<ProjectStatus, string> = {
  'in-development': 'border-warning/25 bg-warning/10 text-warning',
  completed: 'border-accent/25 bg-accent/10 text-accent',
  concept: 'border-line bg-raised text-muted',
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em]',
        statusStyles[status],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-1.5 rounded-full bg-current',
          status === 'in-development' && 'animate-pulse-dot',
        )}
      />
      {label}
    </span>
  );
}
