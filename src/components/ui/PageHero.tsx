import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface PageHeroProps {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  meta?: Array<{ label: string; value: string }>;
  children?: ReactNode;
  className?: string;
}

/** Shared header for interior pages, with breadcrumb and page-specific copy. */
export function PageHero({
  index,
  eyebrow,
  title,
  description,
  meta,
  children,
  className,
}: PageHeroProps) {
  return (
    <section className={cn('relative overflow-hidden border-b border-line/70', className)}>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hero-grid absolute inset-0 opacity-60 dark:opacity-40" />
        <div className="absolute -right-40 -top-24 h-[420px] w-[420px] rounded-full bg-accent/[0.06] blur-3xl" />
      </div>

      <div className="container-shell relative pb-12 pt-28 sm:pb-14 sm:pt-32">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <li>
              <Link to="/" className="transition-colors hover:text-accent">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-line">
              /
            </li>
            <li aria-current="page" className="text-content/80">
              {eyebrow}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
                {index}
              </span>
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
              <p className="eyebrow">{eyebrow}</p>
            </div>
            <h1 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.6rem)] font-semibold leading-[1.03] tracking-[-0.04em]">
              {title}
            </h1>
          </div>
          <p className="max-w-xl text-[15px] leading-relaxed text-muted lg:pb-1">{description}</p>
        </div>

        {meta && meta.length > 0 ? (
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line/70 pt-6">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-[13px] font-medium text-content">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {children}
      </div>
    </section>
  );
}
