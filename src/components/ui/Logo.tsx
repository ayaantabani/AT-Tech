import { Link } from 'react-router-dom';
import { site } from '../../config/site';
import { cn } from '../../utils/cn';

interface LogoProps {
  className?: string;
  withTagline?: boolean;
  onNavigate?: () => void;
}

export function Logo({ className, withTagline = false, onNavigate }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className={cn('group inline-flex items-center gap-3', className)}
    >
      <span
        aria-hidden="true"
        className="relative grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border border-accent/30 bg-accent/[0.08] font-display text-[13px] font-bold tracking-[-0.04em] text-accent transition-colors duration-200 group-hover:border-accent/60"
      >
        {site.initials}
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em] text-content">
          {site.owner}
        </span>
        {withTagline ? (
          <>
            {' '}
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              {site.brand} · {site.role}
            </span>
          </>
        ) : null}{' '}
        <span className="sr-only">Back to top</span>
      </span>
    </Link>
  );
}
