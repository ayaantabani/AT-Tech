import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { navigation, site } from '../../config/site';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { cn } from '../../utils/cn';
import { ButtonLink } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

function isItemActive(pathname: string, path: string): boolean {
  if (path === '/') return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useFocusTrap(open, panelRef, onClose);
  useLockBodyScroll(open);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] lg:hidden">
      <div className="absolute inset-0 bg-canvas" aria-hidden="true" />
      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        tabIndex={-1}
        className="relative flex h-full animate-fade-rise flex-col overflow-y-auto"
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
          <Logo onNavigate={onClose} />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid h-10 w-10 place-items-center rounded-btn border border-line bg-panel text-content transition-colors hover:border-accent/40 hover:text-accent"
            >
              <X className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col px-5 py-8 sm:px-8 sm:py-10">
          <nav aria-label="Mobile primary navigation">
            <ul>
              {navigation.map((item, index) => {
                const isActive = isItemActive(pathname, item.path);
                return (
                  <li key={item.path} className="border-b border-line/70">
                    <Link
                      to={item.path}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                      className="group flex items-center justify-between py-4"
                    >
                      <span className="flex items-baseline gap-4">
                        <span
                          className={cn(
                            'font-mono text-[10px] tracking-[0.14em]',
                            isActive ? 'text-accent' : 'text-muted/70',
                          )}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={cn(
                            'font-display text-2xl font-medium tracking-[-0.02em] transition-colors',
                            isActive ? 'text-accent' : 'text-content group-hover:text-accent',
                          )}
                        >
                          {item.label}
                        </span>
                      </span>
                      <ArrowRight
                        className={cn(
                          'h-4 w-4 transition-transform duration-200 group-hover:translate-x-1',
                          isActive ? 'text-accent' : 'text-muted',
                        )}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-10 space-y-5">
            <ButtonLink to="/contact" onClick={onClose} size="lg" className="w-full">
              Start a conversation
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {site.availability}
            </div>
            {site.contact.emailIsPlaceholder ? (
              <span className="inline-block text-sm text-muted">
                Email address coming soon
              </span>
            ) : (
              <a
                href={`mailto:${site.contact.email}`}
                className="inline-block text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent"
              >
                {site.contact.email}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener?.('change', handleChange);
    return () => desktop.removeEventListener?.('change', handleChange);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
          scrolled || menuOpen
            ? 'border-b border-line bg-canvas/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="container-shell flex h-[72px] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-200 xl:px-3',
                    isActive ? 'text-content' : 'text-muted hover:text-content',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-2.5 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-300 xl:inset-x-3',
                        isActive ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ButtonLink to="/contact" size="sm" className="hidden md:inline-flex">
              Let&apos;s talk
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 place-items-center rounded-btn border border-line bg-panel text-content transition-colors hover:border-accent/40 hover:text-accent lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
