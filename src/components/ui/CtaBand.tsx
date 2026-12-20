import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from './Button';
import { cn } from '../../utils/cn';

interface CtaBandProps {
  title: string;
  description: string;
  primaryTo: string;
  primaryLabel: string;
  secondaryTo?: string;
  secondaryLabel?: string;
  children?: ReactNode;
  className?: string;
}

export function CtaBand({
  title,
  description,
  primaryTo,
  primaryLabel,
  secondaryTo,
  secondaryLabel,
  children,
  className,
}: CtaBandProps) {
  return (
    <section className={cn('section-pad', className)}>
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-[26px] border border-line bg-panel px-6 py-12 shadow-soft sm:px-10 sm:py-14 lg:px-14">
          <div
            aria-hidden="true"
            className="visual-dots pointer-events-none absolute inset-0 opacity-[0.16]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/[0.09] blur-3xl"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Next step</p>
              <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                {title}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                {description}
              </p>
              {children}
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <ButtonLink to={primaryTo} size="lg">
                {primaryLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              {secondaryTo && secondaryLabel ? (
                <Link
                  to={secondaryTo}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-btn border border-line bg-canvas/40 px-5 text-sm font-medium text-content transition-colors hover:border-accent/45 hover:text-accent"
                >
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
