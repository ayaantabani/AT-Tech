import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Code2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { site } from '../config/site';
import { ButtonLink } from '../components/ui/Button';
import { SocialLinks } from '../components/ui/SocialLinks';

const heroTech = ['React', 'TypeScript', 'Node.js', 'MongoDB'];

const supportFacts = [
  { label: 'Role', value: 'Software Developer' },
  { label: 'Focus', value: 'Web applications & practical software' },
  { label: 'Availability', value: site.availability },
];

function enterDelay(delay: number): CSSProperties {
  return { '--enter-delay': `${delay}ms` } as CSSProperties;
}

export function Hero() {
  const words = site.hero.heading.split(' ');
  const lastWord = words.pop() ?? '';
  const leadWords = words.join(' ');

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-line/70"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hero-grid absolute inset-0 opacity-80 dark:opacity-60" />
        <div className="absolute -right-48 -top-32 h-[620px] w-[620px] rounded-full bg-accent/[0.07] blur-3xl" />
        <div className="absolute -left-56 top-1/3 h-[420px] w-[420px] rounded-full bg-accent/[0.035] blur-3xl" />
      </div>

      <div className="container-shell relative">
        <div className="grid items-center gap-14 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16 lg:pb-20 lg:pt-28">
          <div>
            <div
              className="hero-enter flex flex-wrap items-center gap-3"
              style={enterDelay(0)}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-3 py-1.5 text-[11px] font-medium text-muted backdrop-blur">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                {site.availability}
              </span>
              <span className="hidden h-px w-8 bg-line sm:block" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Portfolio
              </span>
            </div>

            <p className="eyebrow hero-enter mt-9" style={enterDelay(80)}>
              AT Tech <span className="mx-1.5 text-line">/</span> Software Development
            </p>

            <h1
              id="hero-heading"
              className="hero-enter mt-5 text-[clamp(2.55rem,6vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.045em]"
              style={enterDelay(140)}
            >
              {leadWords}{' '}
              <span className="relative inline-block text-accent">
                {lastWord}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-accent/35"
                >
                  <path
                    d="M2 9C58 3 140 2 238 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className="hero-enter mt-8 max-w-xl text-[17px] leading-relaxed text-muted sm:text-lg"
              style={enterDelay(220)}
            >
              {site.hero.intro}
            </p>

            <p
              className="hero-enter mt-4 flex max-w-xl items-start gap-2 text-sm leading-relaxed text-muted/80"
              style={enterDelay(280)}
            >
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent/80" aria-hidden="true" />
              {site.hero.support}
            </p>

            <div
              className="hero-enter mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={enterDelay(340)}
            >
              <ButtonLink to="/projects" size="lg" className="group sm:min-w-[168px]">
                View My Projects
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </ButtonLink>
              <ButtonLink to="/contact" variant="secondary" size="lg">
                Contact Me
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            <Link
              to="/about"
              className="hero-enter mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-accent"
              style={enterDelay(360)}
            >
              More about me
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <div className="hero-enter mt-9" style={enterDelay(420)}>
              <p className="eyebrow mb-3 text-[10px]">Profiles</p>
              <SocialLinks />
            </div>

            <div
              className="hero-enter mt-9 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/80"
              style={enterDelay(500)}
            >
              {heroTech.map((tech, index) => (
                <span key={tech} className="inline-flex items-center gap-3">
                  {index > 0 ? (
                    <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
                  ) : null}
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[30px] border border-line/80 sm:-inset-4"
            />
            <div
              aria-hidden="true"
              className="absolute -right-2 -top-2 h-20 w-20 rounded-tr-2xl border-r border-t border-accent/35"
            />

            <figure className="relative">
              <div className="relative overflow-hidden rounded-[22px] border border-line bg-panel shadow-lift">
                <img
                  src={site.profile.image}
                  alt={site.profile.alt}
                  width={800}
                  height={1000}
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/[0.06]"
                />
              </div>

              <figcaption className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-panel p-4 shadow-soft sm:absolute sm:-bottom-8 sm:-left-7 sm:mt-0 sm:max-w-[290px] sm:shadow-lift">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                    Open to work
                  </span>
                  <span className="mt-1 block text-sm font-medium text-content">
                    Freelance &amp; collaboration
                  </span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="relative border-t border-line/80">
          <dl className="grid gap-0 py-7 sm:grid-cols-3 sm:gap-8">
            {supportFacts.map((fact, index) => (
              <div
                key={fact.label}
                className={
                  index === 0
                    ? 'py-3 sm:py-0'
                    : 'border-t border-line/70 py-3 sm:border-l sm:border-t-0 sm:pl-8 sm:py-0'
                }
              >
                <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  {fact.label}
                </dt>
                <dd className="mt-2 text-[13px] font-medium text-content">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
