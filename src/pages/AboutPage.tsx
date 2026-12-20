import {
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { about } from '../config/about';
import { achievements } from '../config/achievements';
import { education } from '../config/education';
import { experience, hasProfessionalExperience } from '../config/experience';
import { site } from '../config/site';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero } from '../components/ui/PageHero';
import { Reveal } from '../components/ui/Reveal';
import { PageMeta } from '../components/seo/PageMeta';
import type { EducationStatus, ExperienceType } from '../types';
import { cn } from '../utils/cn';

const educationStatusLabels: Record<EducationStatus, string> = {
  completed: 'Completed',
  'in-progress': 'In Progress',
  planned: 'Planned',
  'not-provided': 'Not provided',
};

const educationStatusStyles: Record<EducationStatus, string> = {
  completed: 'border-accent/25 bg-accent/10 text-accent',
  'in-progress': 'border-warning/25 bg-warning/10 text-warning',
  planned: 'border-line bg-raised text-muted',
  'not-provided': 'border-line bg-raised text-muted',
};

const experienceTypeLabels: Record<ExperienceType, string> = {
  employment: 'Employment',
  internship: 'Internship',
  freelance: 'Freelance',
  independent: 'Independent',
};

export function AboutPage() {
  return (
    <>
      <PageMeta
        title="About Ayaan Tabani | AT Tech"
        description="About Ayaan Tabani - Software Developer at AT Tech, his education, learning journey, and independent development experience."
        path="/about"
      />

      <PageHero
        index="01"
        eyebrow="About"
        title={about.title}
        description={about.intro}
        meta={[
          { label: 'Role', value: site.role },
          { label: 'Education', value: 'ADSE in progress' },
          { label: 'Experience', value: 'Independent projects' },
        ]}
      />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="eyebrow">Professional introduction</p>
            <h2 className="mt-4 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
              Building practical software applications and digital solutions.
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="mt-6 inline-flex items-center gap-2 text-[11px] text-muted">
              <MapPin className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
              Location not published yet
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {about.focus.map((item, index) => (
              <Reveal key={item.title} delay={index * 50} className="h-full">
                <div className="h-full rounded-card border border-line bg-panel p-5">
                  <Layers className="h-4 w-4 text-accent/80" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad border-b border-line/70 bg-panel/30" aria-labelledby="journey-heading">
        <div className="container-shell">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
              01
            </span>
            <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
            <p className="eyebrow">Learning journey</p>
          </div>
          <h2
            id="journey-heading"
            className="mt-5 max-w-2xl text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
          >
            From fundamentals to real interfaces.
          </h2>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {about.learningJourney.map((item, index) => (
              <Reveal key={item.title} delay={index * 50} className="h-full">
                <li className="flex h-full flex-col rounded-card border border-line bg-panel p-5">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-accent">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 text-sm font-semibold">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    {item.description}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-pad border-b border-line/70" aria-labelledby="education-heading">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
                02
              </span>
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
              <p className="eyebrow">Education</p>
            </div>
            <h2
              id="education-heading"
              className="mt-5 text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
            >
              A structured timeline.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              Only confirmed details are listed. Missing institution names, dates, and results
              are shown as not provided rather than guessed.
            </p>
          </div>

          <ol className="border-t border-line">
            {education.map((record) => (
              <li key={record.id} className="border-b border-line py-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                    <GraduationCap className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
                    {record.period || 'Dates not provided'}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]',
                      educationStatusStyles[record.status],
                    )}
                  >
                    {educationStatusLabels[record.status]}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.02em]">
                  {record.program}
                </h3>
                {record.field ? (
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-accent/90">
                    {record.field}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm text-content/85">
                  {record.institution || 'Institution not provided yet'}
                </p>
                {record.details ? (
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{record.details}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-pad border-b border-line/70 bg-panel/30" aria-labelledby="experience-heading">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
                03
              </span>
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
              <p className="eyebrow">Experience</p>
            </div>
            <h2
              id="experience-heading"
              className="mt-5 text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
            >
              Independent projects &amp; practical development.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              {hasProfessionalExperience
                ? 'Verified roles, internships, and freelance work are listed below.'
                : 'No employment, internship, or freelance engagements are listed yet. What is shown here is independent development work.'}
            </p>
          </div>

          <div className="space-y-4">
            {experience.length > 0 ? (
              experience.map((record) => (
                <article
                  key={record.id}
                  className="rounded-card border border-line bg-panel p-6 shadow-soft sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                      <Briefcase className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
                      {experienceTypeLabels[record.type]}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      {record.period}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.02em]">
                    {record.role}
                  </h3>
                  {record.organization ? (
                    <p className="mt-1 text-sm text-content/85">{record.organization}</p>
                  ) : null}
                  <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                    {record.description}
                  </p>
                  {record.highlights.length > 0 ? (
                    <ul className="mt-4 space-y-1.5 border-t border-line/70 pt-4">
                      {record.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" aria-hidden="true" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))
            ) : (
              <p className="rounded-card border border-dashed border-line bg-panel p-8 text-sm text-muted">
                Experience records will appear here once they are verified.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section-pad border-b border-line/70" aria-labelledby="achievements-heading">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
                04
              </span>
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
              <p className="eyebrow">Achievements &amp; certificates</p>
            </div>
            <h2
              id="achievements-heading"
              className="mt-5 text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
            >
              Only real records.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              Certificates and achievements appear here only after they have been earned and
              verified.
            </p>
          </div>

          {achievements.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {achievements.map((achievement) => (
                <li
                  key={achievement.id}
                  className="rounded-card border border-line bg-panel p-5"
                >
                  <Award className="h-4 w-4 text-accent/80" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold">{achievement.title}</h3>
                  <p className="mt-1 text-xs text-muted">
                    {[achievement.issuer, achievement.year].filter(Boolean).join(' - ')}
                  </p>
                  {achievement.url ? (
                    <a
                      href={achievement.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-xs font-medium text-accent underline decoration-accent/30 underline-offset-4"
                    >
                      View credential
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-start justify-center rounded-card border border-dashed border-line bg-panel/50 p-8">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-raised text-muted">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-medium text-content">
                Nothing listed yet
              </p>
              <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
                Completed courses, certificates, and achievements will be added here as they are
                finished.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section-pad border-b border-line/70 bg-panel/30" aria-labelledby="principles-heading">
        <div className="container-shell">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
              05
            </span>
            <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
            <p className="eyebrow">Working principles</p>
          </div>
          <h2
            id="principles-heading"
            className="mt-5 max-w-2xl text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
          >
            How I approach the work.
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {about.principles.map((principle, index) => (
              <Reveal key={principle.title} delay={index * 60} className="h-full">
                <div className="h-full rounded-card border border-line bg-panel p-6">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-accent">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-medium tracking-[-0.02em]">
                    {principle.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
                    {principle.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card border border-line bg-panel/60 px-5 py-4 text-[12.5px] text-muted">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-accent/80" aria-hidden="true" />
              Continuous learning
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent/80" aria-hidden="true" />
              Privacy-conscious design
            </span>
          </div>
        </div>
      </section>

      <CtaBand
        title="Want the longer version of this story?"
        description="The projects page shows what has actually been built, and the contact page is the best way to reach me."
        primaryTo="/projects"
        primaryLabel="See projects"
        secondaryTo="/contact"
        secondaryLabel="Contact me"
      />
    </>
  );
}
