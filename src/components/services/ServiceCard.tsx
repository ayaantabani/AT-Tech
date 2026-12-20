import type { LucideIcon } from 'lucide-react';
import {
  ArrowUpRight,
  Briefcase,
  Bug,
  Check,
  Code2,
  Database,
  Gauge,
  Layers,
  LayoutDashboard,
  MessageSquare,
  MonitorSmartphone,
  Plug,
  Users,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Service, ServiceAvailability, ServiceIconName } from '../../types';
import { availabilityLabels } from '../../config/services';
import { cn } from '../../utils/cn';

const serviceIcons: Record<ServiceIconName, LucideIcon> = {
  monitor: MonitorSmartphone,
  code: Code2,
  dashboard: LayoutDashboard,
  briefcase: Briefcase,
  users: Users,
  wrench: Wrench,
  database: Database,
  api: Plug,
  gauge: Gauge,
  bug: Bug,
  message: MessageSquare,
  layers: Layers,
};

const availabilityStyles: Record<ServiceAvailability, string> = {
  available: 'border-accent/25 bg-accent/10 text-accent',
  'on-request': 'border-warning/25 bg-warning/10 text-warning',
  'coming-soon': 'border-line bg-raised text-muted',
};

interface ServiceCardProps {
  service: Service;
  index: number;
  className?: string;
}

export function ServiceCard({ service, index, className }: ServiceCardProps) {
  const Icon = serviceIcons[service.icon] ?? Code2;

  return (
    <article
      className={cn(
        'group flex h-full flex-col rounded-card border border-line bg-panel p-6 shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-lift',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-raised text-muted transition-colors duration-200 group-hover:border-accent/25 group-hover:text-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
              availabilityStyles[service.availability],
            )}
          >
            {availabilityLabels[service.availability]}
          </span>
          <span className="font-mono text-[10px] tracking-[0.12em] text-muted/60">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
      </div>

      <h3 className="mt-6 text-[16px] font-semibold tracking-[-0.01em]">{service.title}</h3>
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{service.description}</p>

      <div className="mt-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          What you receive
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {service.deliverables.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-content/80">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {service.technologies.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Technologies for ${service.title}`}>
          {service.technologies.map((technology) => (
            <li
              key={technology}
              className="rounded-full border border-line bg-canvas/70 px-2 py-0.5 text-[10.5px] text-muted"
            >
              {technology}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto border-t border-line/70 pt-4">
        <Link
          to={`/contact?service=${service.id}`}
          aria-label={`Inquire about ${service.title}`}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-content transition-colors duration-200 hover:text-accent"
        >
          Inquire
          <ArrowUpRight
            className="h-3.5 w-3.5 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
