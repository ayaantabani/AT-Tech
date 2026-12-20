import type { CSSProperties } from 'react';
import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { processSteps } from '../config/process';
import type { ProcessStep } from '../types';
import { useInView } from '../hooks/useInView';
import { cn } from '../utils/cn';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';

interface ProcessStepItemProps {
  step: ProcessStep;
  delay: number;
}

function ProcessStepItem({ step, delay }: ProcessStepItemProps) {
  const { ref, inView } = useInView<HTMLLIElement>();

  return (
    <li
      ref={ref}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
      className={cn(
        'reveal group grid grid-cols-[auto_1fr] gap-5 border-b border-line py-7 transition-colors duration-200 sm:gap-8 sm:py-8',
        inView && 'is-visible',
      )}
    >
      <div className="flex flex-col items-center">
        <span className="font-mono text-[11px] tracking-[0.12em] text-accent">
          {step.number}
        </span>
        <span
          aria-hidden="true"
          className="mt-4 h-full w-px bg-line transition-colors duration-200 group-hover:bg-accent/30"
        />
      </div>
      <div className="pb-1">
        <h3 className="font-display text-xl font-medium tracking-[-0.02em] sm:text-[1.35rem]">
          {step.title}
        </h3>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
          {step.description}
        </p>
      </div>
    </li>
  );
}

export function Process() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="section-pad border-b border-line/70"
    >
      <div className="container-shell">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              index="05"
              eyebrow="Work Process"
              title="A straightforward path from idea to delivery."
              description="No mystery stages. Each step has a clear purpose, and decisions are made with your input before the next one begins."
              headingId="process-heading"
            />

            <Reveal delay={100}>
              <div className="mt-8 rounded-card border border-line bg-panel p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Good to know
                </p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
                  Timelines, scope, and deliverables are agreed in writing before development
                  starts. If something changes, it is discussed first.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Start with a conversation
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>

          <ol className="border-t border-line">
            {processSteps.map((step, index) => (
              <ProcessStepItem key={step.number} step={step} delay={index * 60} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
