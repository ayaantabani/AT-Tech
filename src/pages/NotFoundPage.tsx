import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { navigation } from '../config/site';
import { PageMeta } from '../components/seo/PageMeta';
import { ButtonLink } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <>
      <PageMeta title="Page not found | AT Tech" noindex />
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="hero-grid absolute inset-0 opacity-60 dark:opacity-40" />
        </div>
        <div className="container-shell relative flex min-h-[70vh] flex-col justify-center py-28 sm:py-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Error 404
          </p>
          <h1 className="mt-5 max-w-2xl text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
            This page could not be found.
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
            The link may be outdated, or the page may have moved. Everything else is still
            here - pick a destination below.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/" size="lg">
              Back to home
            </ButtonLink>
            <ButtonLink to="/projects" variant="secondary" size="lg">
              View projects
            </ButtonLink>
          </div>

          <div className="mt-14 max-w-xl rounded-card border border-line bg-panel p-6">
            <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              <Compass className="h-3.5 w-3.5 text-accent/80" aria-hidden="true" />
              All pages
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
              {navigation.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
                  >
                    <ArrowLeft
                      className="h-3 w-3 rotate-180 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
