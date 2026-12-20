import type { LucideIcon } from 'lucide-react';
import {
  Code2,
  Database,
  Info,
  MonitorSmartphone,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { skillLearningStatuses, skillLevels, skills, skillNote } from '../config/skills';
import type { SkillIconName } from '../types';
import { SkillCard } from '../components/skills/SkillCard';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero } from '../components/ui/PageHero';
import { PageMeta } from '../components/seo/PageMeta';

const skillIcons: Record<SkillIconName, LucideIcon> = {
  monitor: MonitorSmartphone,
  server: Server,
  database: Database,
  code: Code2,
  wrench: Wrench,
  sparkles: Sparkles,
};

const levelBadgeStyles: Record<string, string> = {
  beginner: 'border-line bg-raised text-muted',
  learning: 'border-accent/20 bg-accent/[0.06] text-accent/90',
  intermediate: 'border-accent/30 bg-accent/10 text-accent',
  advanced: 'border-accent/40 bg-accent/15 text-accent',
};

export function SkillsPage() {
  const totalSkills = skills.reduce((total, category) => total + category.items.length, 0);
  const currentlyLearning = skills.reduce(
    (total, category) => total + category.items.filter((item) => item.status === 'learning').length,
    0,
  );

  return (
    <>
      <PageMeta
        title="Skills & Technologies | AT Tech"
        description="Ayaan Tabani's technical skills across frontend, backend, programming languages, and data & machine learning - with proficiency levels only where confirmed."
        path="/skills"
      />

      <PageHero
        index="02"
        eyebrow="Skills"
        title="The tools I actually use."
        description="An honest inventory of technologies from real development work and current study. Levels are confirmed by the owner, never generated, and there are no percentage ratings."
        meta={[
          { label: 'Categories', value: String(skills.length) },
          { label: 'Listed skills', value: String(totalSkills) },
          { label: 'Currently learning', value: String(currentlyLearning) },
        ]}
      />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell">
          <div className="flex flex-col gap-6 rounded-card border border-line bg-panel p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Proficiency scale
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-dashed border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    To confirm
                  </span>
                  {skillLevels.map((level) => (
                    <span
                      key={level.id}
                      className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] ${levelBadgeStyles[level.id]}`}
                    >
                      {level.label}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Learning status
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skillLearningStatuses.map((status) => (
                    <span
                      key={status.id}
                      className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] ${
                        status.id === 'learning'
                          ? 'border-accent/30 bg-accent/10 text-accent'
                          : 'border-line bg-raised text-muted'
                      }`}
                    >
                      {status.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p className="flex max-w-md items-start gap-2 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" aria-hidden="true" />
              {skillNote}
            </p>
          </div>

          <div className="mt-14 space-y-16">
            {skills.map((category) => {
              const Icon = skillIcons[category.icon] ?? Code2;
              return (
                <section key={category.id} aria-labelledby={`skill-${category.id}-heading`}>
                  <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-panel text-accent">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2
                          id={`skill-${category.id}-heading`}
                          className="font-display text-2xl font-medium tracking-[-0.025em]"
                        >
                          {category.title}
                        </h2>
                        <p className="mt-1 text-[13.5px] text-muted">{category.description}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {category.items.length} skill{category.items.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {category.items.map((skill) => (
                      <SkillCard key={`${category.id}-${skill.name}`} skill={skill} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBand
        title="Need one of these technologies in your project?"
        description="Tell me what you are building and we can check whether it is a good fit."
        primaryTo="/contact"
        primaryLabel="Discuss a project"
        secondaryTo="/services"
        secondaryLabel="View services"
      />
    </>
  );
}
