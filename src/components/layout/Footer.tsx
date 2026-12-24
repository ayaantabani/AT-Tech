import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { footerNavigation, site } from '../../config/site';
import { socials } from '../../config/social-links';
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons';
import { Logo } from '../ui/Logo';
import { SocialLinks } from '../ui/SocialLinks';

function scrollToTop() {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

export function Footer() {
  const year = new Date().getFullYear();
  const hasSocials = socials.some((social) => social.url);

  return (
    <footer className="relative border-t border-line bg-panel/40">
      <div className="container-shell">
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr] lg:gap-16 lg:py-16">
          <div className="max-w-sm">
            <Logo withTagline />
            <p className="mt-5 text-sm leading-relaxed text-muted">
              The professional portfolio of Ayaan Tabani - building modern web applications and
              practical software solutions.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-canvas/50 px-3 py-1.5 text-[11px] text-muted">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              {site.availability}
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Navigate
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {footerNavigation.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-muted transition-colors hover:text-content"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Connect
            </h2>
            {site.contact.emailIsPlaceholder ? (
              <span className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
                <Mail className="h-4 w-4 text-muted" aria-hidden="true" />
                Email address coming soon
              </span>
            ) : (
              <a
                href={`mailto:${site.contact.email}`}
                className="mt-4 inline-flex items-center gap-2 text-sm text-content transition-colors hover:text-accent"
              >
                <Mail className="h-4 w-4 text-muted" aria-hidden="true" />
                {site.contact.email}
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </a>
            )}
            <SocialLinks className="mt-4" />
            {!hasSocials ? (
              <p className="mt-5 flex items-center gap-2 text-xs text-muted">
                <GitHubIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <LinkedInIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Profile links will appear here once they are public.
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {'© '}{year}{' AT Tech. All rights reserved. Created by Ayaan Tabani.'}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>Built with React, TypeScript &amp; Tailwind CSS.</p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-muted transition-colors hover:text-accent"
            >
              Back to top
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
