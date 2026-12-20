import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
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
import { Button } from '../components/ui/Button';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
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

function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="container-shell flex min-h-screen items-center justify-center py-24">
        {children}
      </div>
    </div>
  );
}

function AdminHeader() {
  const { session, signOut } = useAdminAuth();

  return (
    <header className="border-b border-line bg-panel/60 backdrop-blur">
      <div className="container-shell flex h-[72px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Logo />
          <span className="hidden rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-accent sm:inline-flex">
            Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden max-w-[180px] truncate text-xs text-muted lg:block">
            {session?.user.email}
          </span>
          <ThemeToggle />
          <Link
            to="/"
            className="hidden h-10 items-center gap-1.5 rounded-btn border border-line bg-panel px-3.5 text-[13px] font-medium text-content transition-colors hover:border-accent/40 hover:text-accent sm:inline-flex"
          >
            View site
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Button variant="secondary" size="sm" onClick={() => void signOut()}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

function AdminNav() {
  return (
    <nav aria-label="Admin navigation" className="mt-6 overflow-x-auto no-scrollbar">
      <ul className="flex min-w-max gap-1 rounded-card border border-line bg-panel p-1.5">
        {ADMIN_NAV.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-btn px-3.5 py-2 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-accent text-accent-ink'
                    : 'text-muted hover:bg-raised hover:text-content',
                )
              }
            >
              <item.Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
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

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  return (
    <div className="min-h-screen bg-canvas">
      <AdminHeader />
      <div className="container-shell py-8">
        <AdminNav />
        <div className="mt-8">
          <AdminAccessGate key={session?.user.id ?? 'signed-out'}>
            <Routes>
              <Route index element={<OverviewPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="downloads" element={<DownloadsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </AdminAccessGate>
        </div>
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
