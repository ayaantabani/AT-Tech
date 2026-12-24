import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  FolderGit2,
  Image as ImageIcon,
  Info,
  Lightbulb,
  ListChecks,
  MonitorCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { publicProjects } from '../config/projects';
import { ProjectActions } from '../components/projects/ProjectActions';
import { ProjectMedia } from '../components/projects/ProjectMedia';
import { StatusBadge } from '../components/ui/StatusBadge';
import { CtaBand } from '../components/ui/CtaBand';
import { PageMeta } from '../components/seo/PageMeta';
import { NotFoundPage } from './NotFoundPage';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const project = publicProjects.find((item) => item.slug === slug);

  if (!project) return <NotFoundPage />;

  return (
    <>
      <PageMeta
        title={`${project.name} | Projects | AT Tech`}
        description={project.tagline}
        path={`/projects/${project.slug}`}
      />

      <section className="relative overflow-hidden border-b border-line/70">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="hero-grid absolute inset-0 opacity-60 dark:opacity-40" />
          <div className="absolute -right-40 -top-24 h-[420px] w-[420px] rounded-full bg-accent/[0.06] blur-3xl" />
        </div>

        <div className="container-shell relative pb-12 pt-28 sm:pb-14 sm:pt-32">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <li>
                <Link to="/" className="transition-colors hover:text-accent">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-line">
                /
              </li>
              <li>
                <Link to="/projects" className="transition-colors hover:text-accent">
                  Projects
                </Link>
              </li>
              <li aria-hidden="true" className="text-line">
                /
              </li>
              <li aria-current="page" className="text-content/80">
                {project.name}
              </li>
            </ol>
          </nav>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  <FolderGit2 className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
                  Project details
                </span>
                <StatusBadge status={project.status} label={project.statusLabel} />
                {project.repositoryNote ? (
                  <span className="rounded-full border border-line bg-raised px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                    {project.repositoryNote}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-5 text-[clamp(2.4rem,5.4vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                {project.name}
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
                {project.tagline}
              </p>
            </div>

            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-2 text-[13px] font-medium text-muted transition-colors hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Projects
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Technology stack">
            {project.stack.map((technology) => (
              <li
                key={technology}
                className="rounded-full border border-line bg-panel/70 px-2.5 py-1 text-[11px] font-medium text-content/90"
              >
                {technology}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-pad border-b border-line/70">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <div className="min-w-0">
            <div className="overflow-hidden rounded-card border border-line shadow-soft">
              <ProjectMedia
                project={project}
                priority
                className="min-h-[280px] sm:min-h-[380px]"
              />
            </div>

            <div className="mt-12 space-y-12">
              <section aria-labelledby="overview-heading">
                <h2
                  id="overview-heading"
                  className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                >
                  <MonitorCheck className="h-5 w-5 text-accent/80" aria-hidden="true" />
                  Overview
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  {project.description}
                </p>
                {project.role ? (
                  <div className="mt-5 rounded-card border border-accent/25 bg-accent/[0.05] p-5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                      My role / contribution
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-content/85">
                      {project.role}
                    </p>
                  </div>
                ) : null}
                <div className="mt-5 rounded-card border border-line bg-panel p-5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    Purpose
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-content/85">
                    {project.purpose}
                  </p>
                </div>
              </section>

              <section aria-labelledby="problem-heading">
                <h2
                  id="problem-heading"
                  className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                >
                  <Lightbulb className="h-5 w-5 text-accent/80" aria-hidden="true" />
                  The problem
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-muted">{project.problem}</p>
              </section>

              <section aria-labelledby="features-heading">
                <h2
                  id="features-heading"
                  className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                >
                  <ListChecks className="h-5 w-5 text-accent/80" aria-hidden="true" />
                  Main features
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 rounded-btn border border-line bg-panel px-4 py-3 text-[13px] leading-relaxed text-content/85"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>

              {project.challenges.length > 0 ? (
                <section aria-labelledby="challenges-heading">
                  <h2
                    id="challenges-heading"
                    className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                  >
                    <Wrench className="h-5 w-5 text-accent/80" aria-hidden="true" />
                    Challenges &amp; solutions
                  </h2>
                  <div className="mt-4 space-y-3">
                    {project.challenges.map((item) => (
                      <article
                        key={item.title}
                        className="rounded-card border border-line bg-panel p-5"
                      >
                        <h3 className="text-sm font-semibold">{item.title}</h3>
                        <dl className="mt-3 space-y-2.5 text-[13px] leading-relaxed">
                          <div>
                            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                              Challenge
                            </dt>
                            <dd className="mt-1 text-muted">{item.challenge}</dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent/90">
                              Solution
                            </dt>
                            <dd className="mt-1 text-content/85">{item.solution}</dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              <section aria-labelledby="requirements-heading">
                <h2
                  id="requirements-heading"
                  className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                >
                  <BookOpen className="h-5 w-5 text-accent/80" aria-hidden="true" />
                  System requirements
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {project.requirements.map((requirement) => (
                    <li
                      key={requirement}
                      className="flex items-start gap-2.5 rounded-btn border border-line bg-panel px-4 py-3 text-[13px] leading-relaxed text-content/85"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      {requirement}
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="setup-heading">
                <h2
                  id="setup-heading"
                  className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                >
                  <Terminal className="h-5 w-5 text-accent/80" aria-hidden="true" />
                  Installation &amp; setup
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Commands are taken from the documentation inside the downloaded archive.
                </p>
                <div className="mt-4 space-y-3">
                  {project.setup.map((group, index) => (
                    <div
                      key={group.title}
                      className="rounded-card border border-line bg-panel p-5"
                    >
                      <p className="flex items-center gap-2.5 text-sm font-semibold">
                        <span className="font-mono text-[10px] tracking-[0.12em] text-accent">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {group.title}
                      </p>
                      <pre className="mt-3 overflow-x-auto rounded-btn border border-line bg-canvas/60 p-3.5 font-mono text-[12px] leading-relaxed text-content/85">
                        <code>{group.commands.join('\n')}</code>
                      </pre>
                      {group.note ? (
                        <p className="mt-2.5 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                          <Info
                            className="mt-0.5 h-3 w-3 shrink-0 text-accent/80"
                            aria-hidden="true"
                          />
                          {group.note}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>

              <section aria-labelledby="screenshots-heading">
                <div className="flex items-center justify-between gap-4">
                  <h2
                    id="screenshots-heading"
                    className="flex items-center gap-2.5 font-display text-2xl font-medium tracking-[-0.025em]"
                  >
                    <ImageIcon className="h-5 w-5 text-accent/80" aria-hidden="true" />
                    Screenshots
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {project.screenshots.length}
                  </span>
                </div>
                {project.screenshots.length > 0 ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {project.screenshots.map((screenshot) => (
                      <figure key={screenshot.src}>
                        <img
                          src={screenshot.src}
                          alt={screenshot.alt}
                          loading="lazy"
                          className="w-full rounded-card border border-line shadow-soft"
                        />
                        <figcaption className="mt-2 text-[11px] text-muted">
                          {screenshot.alt}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-3 rounded-card border border-dashed border-line bg-panel/50 p-5 text-[13px] text-muted">
                    <ImageIcon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    Screenshots will be published when they are available.
                  </div>
                )}
              </section>
            </div>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-card border border-line bg-panel p-6 shadow-soft">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Project details
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-3">
                  <dt className="text-muted">Status</dt>
                  <dd>
                    <StatusBadge status={project.status} label={project.statusLabel} />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-3">
                  <dt className="text-muted">Repository</dt>
                  <dd className="text-right font-medium text-content">
                    {project.repositoryNote ?? 'See repository'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-3">
                  <dt className="text-muted">Stack</dt>
                  <dd className="font-medium text-content">
                    {project.stack.length} technologies
                  </dd>
                </div>
                {project.download ? (
                  <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-3">
                    <dt className="text-muted">Archive</dt>
                    <dd className="text-right font-medium text-content">
                      {project.download.sizeLabel}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Live demo</dt>
                  <dd className="font-medium text-content">
                    {project.links.live ? 'Available' : 'No live demo yet'}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <ProjectActions project={project} variant="full" />
              </div>

              {!project.links.live ? (
                <p className="mt-3 text-[11px] leading-relaxed text-muted">
                  No live demo is published for this project.
                </p>
              ) : null}

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" aria-hidden="true" />
                {project.linksNote}
              </p>

              <Link
                to={`/contact?subject=${encodeURIComponent(`A project like ${project.name}`)}`}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-btn bg-accent px-5 py-3 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
              >
                Discuss a similar project
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {project.credits ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-card border border-line bg-panel/60 p-4 text-[11px] leading-relaxed text-muted">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" aria-hidden="true" />
                <span>
                  <span className="font-medium text-content/80">Project credits: </span>
                  {project.credits}
                </span>
              </div>
            ) : null}

            {project.note ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-card border border-warning/20 bg-warning/[0.06] p-4 text-[11px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
                {project.note}
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      <CtaBand
        title="Have something similar in mind?"
        description="Tell me about the problem you want to solve and we can figure out the right scope together."
        primaryTo="/contact"
        primaryLabel="Start a conversation"
        secondaryTo="/projects"
        secondaryLabel="Back to projects"
      />
    </>
  );
}
