import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  Activity,
  Download,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
} from 'lucide-react';
import { AdminAuthProvider, AdminLogin, useAdminAuth } from './auth';
import { ConfigNotice, LoadingBlock } from './components';
import { PageMeta } from '../components/seo/PageMeta';
import { ApiError, adminFetch, setUnauthorizedHandler } from './lib/api';
import { cacheAdminVerification, isAdminVerificationCached } from './lib/adminVerification';
import { isSupabaseConfigured } from './lib/supabase';
import { useAdminData } from './lib/useAdminData';
import type { DashboardStats } from './lib/types';
import { Button } from '../components/ui/Button';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { site } from '../config/site';
import { OverviewPage } from './pages/OverviewPage';
import { MessagesPage } from './pages/MessagesPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { cn } from '../utils/cn';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', end: true, Icon: LayoutDashboard },
  { to: '/admin/messages', label: 'Messages', end: false, Icon: Mail },
  { to: '/admin/downloads', label: 'Downloads', end: false, Icon: Download },
  { to: '/admin/analytics', label: 'Analytics', end: false, Icon: Activity },
] as const;

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/messages': 'Messages',
  '/admin/downloads': 'Downloads',
  '/admin/analytics': 'Analytics',
};

function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-canvas">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-accent/[0.08] to-transparent"
      />
      <div className="absolute right-5 top-5 z-10 sm:right-8">
        <ThemeToggle />
      </div>
      <div className="container-shell relative flex min-h-screen items-center justify-center py-24">
        {children}
      </div>
    </div>
  );
}

function AdminIdentity({ compact = false }: { compact?: boolean }) {
  const { session } = useAdminAuth();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img
        src={site.profile.image}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full border border-accent/30 object-cover"
        loading="lazy"
      />
      <div className={cn('min-w-0', compact && 'hidden md:block')}>
        <p className="flex items-center gap-2 truncate text-sm font-semibold text-content">
          {site.owner}
          <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-accent">
            Admin
          </span>
        </p>
        <p className="truncate text-[11px] text-muted">{session?.user.email}</p>
      </div>
    </div>
  );
}

function AdminSidebar({ unreadMessages }: { unreadMessages: number | null }) {
  const { signOut } = useAdminAuth();

  return (
    <aside className="border-b border-line bg-panel/70 backdrop-blur lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-6 lg:py-6">
        <Logo withTagline />
        <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-accent lg:hidden">
          Admin
        </span>
      </div>

      <nav aria-label="Admin navigation" className="px-3 pb-3 sm:px-6 lg:flex-1 lg:px-4 lg:pb-0">
        <p className="hidden px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted lg:block">
          Dashboard
        </p>
        <ul className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col lg:overflow-visible">
          {ADMIN_NAV.map((item) => (
            <li key={item.to} className="shrink-0 lg:shrink">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-3 rounded-btn px-3.5 py-2.5 text-[13.5px] font-medium transition-colors',
                    isActive
                      ? 'bg-accent/10 text-accent'
                      : 'text-muted hover:bg-raised hover:text-content',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-0 top-1/2 hidden h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent lg:block',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <item.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    {item.label === 'Messages' &&
                    unreadMessages !== null &&
                    unreadMessages > 0 ? (
                      <span
                        aria-label={`${unreadMessages} unread messages`}
                        className="min-w-5 rounded-full bg-accent px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold leading-none text-accent-ink"
                      >
                        {unreadMessages > 99 ? '99+' : unreadMessages}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden border-t border-line p-4 lg:block">
        <div className="rounded-card border border-line bg-canvas/60 p-4">
          <AdminIdentity />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              to="/"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-btn border border-line bg-panel px-3 text-[12.5px] font-medium text-content transition-colors hover:border-accent/40 hover:text-accent"
            >
              View site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Button variant="secondary" size="sm" onClick={() => void signOut()}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function AdminTopBar() {
  const { signOut } = useAdminAuth();
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] ?? 'Overview';

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
            AT Tech · Admin
          </p>
          <h1 className="truncate font-display text-xl font-semibold tracking-[-0.02em] text-content">
            {title}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden xl:block">
            <AdminIdentity compact />
          </div>
          <ThemeToggle />
          <Link
            to="/"
            className="hidden h-10 items-center gap-1.5 rounded-btn border border-line bg-panel px-3.5 text-[13px] font-medium text-content transition-colors hover:border-accent/40 hover:text-accent sm:inline-flex lg:hidden"
          >
            View site
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            onClick={() => void signOut()}
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

/** Confirms with the API that this account is really an authorized admin. */
function AdminAccessGate({ children }: { children: ReactNode }) {
  const { session, signOut } = useAdminAuth();
  const userId = session?.user.id ?? '';
  const [state, setState] = useState<'checking' | 'allowed' | 'denied'>(() =>
    userId && isAdminVerificationCached(userId) ? 'allowed' : 'checking',
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (state !== 'checking' || !userId) return;
    let active = true;
    adminFetch<{ user: { email: string } }>('/api/admin/me')
      .then(() => {
        if (!active) return;
        cacheAdminVerification(userId);
        setState('allowed');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setMessage(
          error instanceof ApiError
            ? error.message
            : 'The admin API could not be reached. Check VITE_API_BASE_URL.',
        );
        setState('denied');
      });
    return () => {
      active = false;
    };
  }, [state, userId]);

  if (!userId) {
    return (
      <div className="rounded-card border border-line bg-panel p-6 text-sm text-muted">
        Sign in to continue.
      </div>
    );
  }
  if (state === 'checking') return <LoadingBlock label="Checking admin access…" />;
  if (state === 'denied') {
    return (
      <div className="rounded-card border border-danger/25 bg-danger/[0.06] p-6">
        <h2 className="text-sm font-semibold text-content">Access denied</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{message}</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}

function AdminDashboard() {
  const { session, signOut } = useAdminAuth();
  const { pathname } = useLocation();
  // Reuses the Overview stats endpoint (30s cache) for the unread badge.
  const { state: statsState, reload: reloadStats } =
    useAdminData<DashboardStats>('/api/admin/stats');
  const firstPathRef = useRef(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  // Keep the unread badge fresh after moving between admin pages
  // (e.g. after marking messages read), without refetching on first load.
  useEffect(() => {
    if (firstPathRef.current) {
      firstPathRef.current = false;
      return;
    }
    reloadStats();
  }, [pathname, reloadStats]);

  const unreadMessages =
    statsState.status === 'ready' ? statsState.data.totals.unreadMessages : null;

  return (
    <div className="min-h-screen bg-canvas text-content lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <AdminSidebar unreadMessages={unreadMessages} />
      <div className="min-w-0">
        <AdminTopBar />
        <main className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <AdminAccessGate key={session?.user.id ?? 'signed-out'}>
            <Routes>
              <Route index element={<OverviewPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="downloads" element={<DownloadsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </AdminAccessGate>
        </main>
      </div>
    </div>
  );
}

function AdminGate() {
  const { status } = useAdminAuth();

  if (!isSupabaseConfigured) {
    return (
      <AdminFrame>
        <ConfigNotice />
      </AdminFrame>
    );
  }
  if (status === 'loading') {
    return (
      <AdminFrame>
        <LoadingBlock label="Loading admin session…" />
      </AdminFrame>
    );
  }
  if (status === 'signed-out') {
    return (
      <AdminFrame>
        <AdminLogin />
      </AdminFrame>
    );
  }
  return <AdminDashboard />;
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <PageMeta
        title="Admin | AT Tech"
        description="Private administration dashboard for the AT Tech portfolio."
        path="/admin"
        noindex
      />
      <AdminGate />
    </AdminAuthProvider>
  );
}
