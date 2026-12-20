import type { ComponentType, SVGProps } from 'react';
import { ArrowUpRight, Download, ExternalLink } from 'lucide-react';
import type { Project } from '../../types';
import { GitHubIcon } from '../ui/BrandIcons';
import { trackDownload } from '../../lib/analytics';
import { cn } from '../../utils/cn';

type ActionIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface ProjectAction {
  id: 'github' | 'download' | 'live';
  label: string;
  shortLabel: string;
  href: string;
  Icon: ActionIcon;
  external?: boolean;
  download?: string;
  alwaysVisible?: boolean;
}

interface ProjectActionsProps {
  project: Project;
  variant?: 'icon' | 'full';
  className?: string;
}

/**
 * GitHub, ZIP download, and live demo stay separate actions.
 * Missing destinations render as clearly marked disabled controls (or are
 * omitted entirely) - never as fake links.
 */
export function ProjectActions({ project, variant = 'icon', className }: ProjectActionsProps) {
  const actions: ProjectAction[] = [
    {
      id: 'github',
      label: 'GitHub repository',
      shortLabel: 'GitHub',
      href: project.links.github,
      Icon: GitHubIcon,
      external: true,
      alwaysVisible: true,
    },
  ];

  if (project.download) {
    actions.push({
      id: 'download',
      label: `Download ZIP (${project.download.sizeLabel})`,
      shortLabel: 'Download ZIP',
      href: project.download.url,
      Icon: Download,
      external: true,
      download: project.download.fileName,
    });
  }

  if (project.links.live) {
    actions.push({
      id: 'live',
      label: 'Live demo',
      shortLabel: 'Live demo',
      href: project.links.live,
      Icon: ExternalLink,
      external: true,
    });
  }

  if (variant === 'icon') {
    const visible = actions.filter((action) => action.href || action.alwaysVisible);

    return (
      <ul className={cn('flex items-center gap-1.5', className)} aria-label="Project links">
        {visible.map((action) => {
          const available = action.href.length > 0;
          return (
            <li key={action.id}>
              {available ? (
                <a
                  href={action.href}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noopener noreferrer' : undefined}
                  aria-label={action.label}
                  title={action.label}
                  onClick={action.id === 'download' ? () => trackDownload(project) : undefined}
                  className="grid h-9 w-9 place-items-center rounded-btn border border-line bg-canvas/50 text-muted transition-colors hover:border-accent/40 hover:text-accent"
                >
                  <action.Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span
                  title={`${action.shortLabel} coming soon`}
                  className="grid h-9 w-9 cursor-default place-items-center rounded-btn border border-dashed border-line text-muted/60"
                >
                  <action.Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">{action.shortLabel} coming soon</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className={cn('grid gap-2', className)}>
      {actions.map((action) => {
        const available = action.href.length > 0;
        return (
          <li key={action.id}>
            {available ? (
              <a
                href={action.href}
                target={action.external ? '_blank' : undefined}
                rel={action.external ? 'noopener noreferrer' : undefined}
                download={action.download}
                onClick={action.id === 'download' ? () => trackDownload(project) : undefined}
                className="flex items-center justify-between gap-3 rounded-btn border border-line bg-canvas/50 px-4 py-3 text-sm text-content transition-colors hover:border-accent/40 hover:text-accent"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <action.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{action.label}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-btn border border-dashed border-line px-4 py-3 text-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <action.Icon className="h-4 w-4" aria-hidden="true" />
                  {action.shortLabel}
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.1em]">Soon</span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
