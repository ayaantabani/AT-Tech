import { ArrowUpRight, FolderGit2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../../types';
import { cn } from '../../utils/cn';
import { buttonStyles } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { ProjectActions } from './ProjectActions';
import { ProjectMedia } from './ProjectMedia';

interface ProjectCardProps {
  project: Project;
  className?: string;
  priority?: boolean;
}

export function ProjectCard({ project, className, priority = false }: ProjectCardProps) {
  const visibleStack = project.stack.slice(0, 5);
  const extraCount = project.stack.length - visibleStack.length;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-card border border-line bg-panel shadow-soft transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-lift',
        className,
      )}
    >
      <ProjectMedia
        project={project}
        priority={priority}
        className="aspect-[16/10] min-h-0 border-b border-line/70"
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            <FolderGit2 className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
            {project.featured ? 'Featured project' : 'Project'}
          </span>
          <StatusBadge status={project.status} label={project.statusLabel} />
        </div>

        <h3 className="mt-5 font-display text-[1.65rem] font-semibold leading-[1.05] tracking-[-0.035em]">
          <Link to={`/projects/${project.slug}`} className="transition-colors hover:text-accent">
            {project.name}
          </Link>
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-muted">{project.tagline}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${project.name} technologies`}>
          {visibleStack.map((technology) => (
            <li
              key={technology}
              className="rounded-full border border-line bg-canvas/70 px-2.5 py-1 text-[11px] font-medium text-content/90"
            >
              {technology}
            </li>
          ))}
          {extraCount > 0 ? (
            <li className="rounded-full border border-line bg-canvas/70 px-2.5 py-1 text-[11px] font-medium text-muted">
              +{extraCount}
            </li>
          ) : null}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
          <Link
            to={`/projects/${project.slug}`}
            className={buttonStyles({ variant: 'secondary', size: 'sm' })}
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <ProjectActions project={project} />
        </div>
      </div>
    </article>
  );
}
