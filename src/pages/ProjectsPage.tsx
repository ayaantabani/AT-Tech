import { FolderGit2, Info } from 'lucide-react';
import { publicProjects } from '../config/projects';
import { ProjectCard } from '../components/projects/ProjectCard';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero } from '../components/ui/PageHero';
import { Reveal } from '../components/ui/Reveal';
import { PageMeta } from '../components/seo/PageMeta';

export function ProjectsPage() {
  return (
    <>
      <PageMeta
        title="Projects | AT Tech"
        description="Public projects by Ayaan Tabani, including the AT Tech portfolio - with features, technology stacks, and development status."
        path="/projects"
      />

      <PageHero
        index="03"
        eyebrow="Projects"
        title="Public work, described honestly."
        description="Only projects approved for public display are listed. Each one has a detail page with its features, stack, and the challenges behind it."
        meta={[
          { label: 'Public projects', value: String(publicProjects.length) },
          { label: 'Links', value: 'Real URLs only' },
          { label: 'Status', value: 'Updated honestly' },
        ]}
      />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell">
          <p className="mb-6 flex max-w-3xl items-start gap-2.5 rounded-card border border-line bg-panel px-4 py-3 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" aria-hidden="true" />
            Group projects, presented by AT Tech with original contributor credits preserved.
          </p>
          {publicProjects.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {publicProjects.map((project, index) => (
                <Reveal key={project.id} delay={(index % 2) * 70} className="h-full min-w-0">
                  <ProjectCard project={project} priority={index === 0} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-panel px-6 py-16 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-raised text-muted">
                <FolderGit2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold">Projects are on the way</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                New work will be published here once it is approved for public display. In the
                meantime, feel free to get in touch.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-5 rounded-card border border-dashed border-line bg-panel/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-canvas text-muted">
                <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">More work is in progress</h2>
                <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-muted">
                  Additional projects will be added here once they are finished and their
                  details can be verified. No placeholder case studies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="Want to see the code behind this site?"
        description="The repository will be linked on the project page once it is public. Until then, you can ask me directly."
        primaryTo="/contact"
        primaryLabel="Ask about the code"
        secondaryTo="/skills"
        secondaryLabel="View skills"
      />
    </>
  );
}
