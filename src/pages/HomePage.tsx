import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { about } from '../config/about';
import { publicProjects } from '../config/projects';
import { services } from '../config/services';
import { skills } from '../config/skills';
import { site } from '../config/site';
import { Hero } from '../sections/Hero';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ServiceCard } from '../components/services/ServiceCard';
import { CtaBand } from '../components/ui/CtaBand';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { PageMeta } from '../components/seo/PageMeta';

const selectedSkillNames = Array.from(
  new Set(skills.flatMap((category) => category.items.map((item) => item.name))),
).slice(0, 10);

export function HomePage() {
  const featuredProjects = publicProjects.filter((project) => project.featured).slice(0, 4);
  const featuredServices = services.filter((service) => service.enabled).slice(0, 3);

  return (
    <>
      <PageMeta title={site.title} description={site.description} path="/" />
      <Hero />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHeading
            index="01"
            eyebrow="Introduction"
            title="Practical software, built with care."
            description={about.intro}
            headingId="home-intro-heading"
          />
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              {about.focus.map((item, index) => (
                <Reveal key={item.title} delay={index * 50} className="h-full">
                  <div className="h-full rounded-card border border-line bg-panel p-5 transition-colors hover:border-accent/30">
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={120}>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
              >
                More about me
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-b border-line/70 bg-panel/40 py-10" aria-label="Selected skills">
        <div className="container-shell flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="eyebrow shrink-0">Selected skills</p>
          <ul className="flex flex-wrap gap-2">
            {selectedSkillNames.map((name) => (
              <li
                key={name}
                className="rounded-full border border-line bg-canvas/60 px-3 py-1 text-[12px] font-medium text-content/85"
              >
                {name}
              </li>
            ))}
          </ul>
          <Link
            to="/skills"
            className="inline-flex shrink-0 items-center gap-2 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
          >
            All skills
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="section-pad border-b border-line/70">
        <div className="container-shell">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              index="02"
              eyebrow="Featured Projects"
              title="Selected work, built around real needs."
              description="A closer look at the projects I present and maintain under AT Tech, with honest role and credit notes on each one."
              headingId="home-projects-heading"
            />
            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-2 pb-1 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
            >
              All projects
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {featuredProjects.length > 0 ? (
            <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-2">
              {featuredProjects.map((project, index) => (
                <Reveal key={project.id} delay={index * 50} className="h-full">
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-card border border-dashed border-line bg-panel p-8 text-sm text-muted">
              Public projects will be listed here as they are approved for display.
            </p>
          )}
        </div>
      </section>

      <section className="section-pad border-b border-line/70 bg-panel/30">
        <div className="container-shell">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              index="03"
              eyebrow="Featured Services"
              title="Ways I can help."
              description="A short selection from the service catalog. Each engagement is scoped and confirmed before work begins."
              headingId="home-services-heading"
            />
            <Link
              to="/services"
              className="inline-flex shrink-0 items-center gap-2 pb-1 text-[13px] font-medium text-accent transition-opacity hover:opacity-80"
            >
              All services
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <Reveal key={service.id} delay={index * 50} className="h-full">
                <ServiceCard service={service} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Have a project or a role in mind?"
        description="Share a little context and I'll get back to you. No pressure, no automated promises - just a conversation about what you need."
        primaryTo="/contact"
        primaryLabel="Start a conversation"
        secondaryTo="/services"
        secondaryLabel="Browse services"
      >
        <p className="mt-4 inline-flex items-center gap-2 text-[11px] text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
          {site.availability}
        </p>
      </CtaBand>
    </>
  );
}
