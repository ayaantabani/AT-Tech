import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Skill, SkillLearningStatus } from '../../types';
import { publicProjects } from '../../config/projects';
import { skillLearningStatuses, skillLevels } from '../../config/skills';
import { cn } from '../../utils/cn';

const levelLabels = Object.fromEntries(
  skillLevels.map((level) => [level.id, level.label]),
) as Record<string, string>;

const statusLabels = Object.fromEntries(
  skillLearningStatuses.map((status) => [status.id, status.label]),
) as Record<SkillLearningStatus, string>;

const levelStyles: Record<string, string> = {
  beginner: 'border-line bg-raised text-muted',
  learning: 'border-accent/20 bg-accent/[0.06] text-accent/90',
  intermediate: 'border-accent/30 bg-accent/10 text-accent',
  advanced: 'border-accent/40 bg-accent/15 text-accent',
};

const statusStyles: Record<SkillLearningStatus, string> = {
  studied: 'border-line bg-raised text-muted',
  learning: 'border-accent/30 bg-accent/10 text-accent',
};

interface SkillCardProps {
  skill: Skill;
  className?: string;
}

export function SkillCard({ skill, className }: SkillCardProps) {
  const relatedProject = skill.project
    ? publicProjects.find((project) => project.slug === skill.project)
    : undefined;
  const levelLabel = skill.level ? (levelLabels[skill.level] ?? skill.level) : null;

  return (
    <li
      className={cn(
        'flex h-full flex-col rounded-card border border-line bg-panel p-5 shadow-soft transition-colors duration-200 hover:border-accent/30',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-[15px] font-semibold tracking-[-0.01em]">{skill.name}</h4>
          <span
            className={cn(
              'mt-2 inline-flex rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
              statusStyles[skill.status],
            )}
          >
            {statusLabels[skill.status]}
          </span>
        </div>
        {levelLabel && skill.level ? (
          <span
            className={cn(
              'shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
              levelStyles[skill.level],
            )}
          >
            {levelLabel}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{skill.usage}</p>
      {relatedProject ? (
        <Link
          to={`/projects/${relatedProject.slug}`}
          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-accent/90 transition-colors hover:text-accent"
        >
          Used in {relatedProject.name}
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      ) : null}
    </li>
  );
}
