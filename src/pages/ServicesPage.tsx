import { Info } from 'lucide-react';
import { services, servicesNote } from '../config/services';
import { ServiceCard } from '../components/services/ServiceCard';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero } from '../components/ui/PageHero';
import { Reveal } from '../components/ui/Reveal';
import { Process } from '../sections/Process';
import { PageMeta } from '../components/seo/PageMeta';

export function ServicesPage() {
  const visibleServices = services.filter((service) => service.enabled);

  return (
    <>
      <PageMeta
        title="Services | AT Tech"
        description="Website development, web applications, business software, and technical services from AT Tech - with availability confirmed for each engagement."
        path="/services"
      />

      <PageHero
        index="04"
        eyebrow="Services"
        title="Development services, scoped around the work."
        description="Practical support for businesses that need a clear, well-built web presence or an internal tool that fits the way they operate."
        meta={[
          { label: 'Services', value: String(visibleServices.length) },
          { label: 'Availability', value: 'Confirmed per service' },
          { label: 'Engagement', value: 'Scoped before work begins' },
        ]}
      />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell">
          <div className="flex flex-col gap-4 rounded-card border border-line bg-panel p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="flex max-w-3xl items-start gap-2.5 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/80" aria-hidden="true" />
              {servicesNote}
            </p>
            <span className="shrink-0 rounded-full border border-warning/25 bg-warning/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-warning">
              On request
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((service, index) => (
              <Reveal key={service.id} delay={(index % 3) * 50} className="h-full">
                <ServiceCard service={service} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Process />

      <CtaBand
        title="Not sure which service fits?"
        description="Describe the problem and I will help you narrow it down - even if the answer is a smaller scope than you expected."
        primaryTo="/contact"
        primaryLabel="Ask a question"
        secondaryTo="/projects"
        secondaryLabel="See projects"
      />
    </>
  );
}
