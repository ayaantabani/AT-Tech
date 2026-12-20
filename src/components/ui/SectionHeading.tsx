import { Reveal } from './Reveal';
import { cn } from '../../utils/cn';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  headingId?: string;
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  headingId,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal className={cn('max-w-3xl', className)}>
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
          {index}
        </span>
        <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
        <p className="eyebrow">{eyebrow}</p>
      </div>
      <h2
        id={headingId}
        className="mt-5 text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
