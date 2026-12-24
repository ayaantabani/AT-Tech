import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { clearAdminDataCache } from './lib/adminDataCache';
import { clearAdminVerification } from './lib/adminVerification';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { site } from '../config/site';

type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

interface AdminAuthValue {
  session: Session | null;
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() =>
    supabase ? 'loading' : 'signed-out',
  );

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const lastUserIdRef = { current: null as string | null };

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      lastUserIdRef.current = data.session?.user.id ?? null;
      setSession(data.session);
      setStatus(data.session ? 'signed-in' : 'signed-out');
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // Clear user-scoped caches whenever the signed-in account changes.
      const nextUserId = nextSession?.user.id ?? null;
      if (nextUserId !== lastUserIdRef.current) {
        clearAdminVerification();
        clearAdminDataCache();
        lastUserIdRef.current = nextUserId;
      }
      setSession(nextSession);
      setStatus(nextSession ? 'signed-in' : 'signed-out');
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
    clearAdminVerification();
    clearAdminDataCache();
    setSession(null);
    setStatus('signed-out');
  }, []);

  const value = useMemo(
    () => ({ session, status, signIn, signOut }),
    [session, status, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider.');
  return context;
}

const MAX_FREE_ATTEMPTS = 3;
const BASE_LOCK_MS = 5000;
const MAX_LOCK_MS = 30000;

export function AdminLogin() {
  const { signIn } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockRemaining, setLockRemaining] = useState(0);

  useEffect(() => {
    if (lockRemaining <= 0) return;
    const timer = window.setTimeout(
      () => setLockRemaining((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [lockRemaining]);

  const locked = lockRemaining > 0;
  const remainingSeconds = lockRemaining;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || locked) return;

    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      setAttempts(0);
    } catch (signInError) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);

      if (nextAttempts >= MAX_FREE_ATTEMPTS) {
        const waitSeconds = Math.min(
          MAX_LOCK_MS / 1000,
          (BASE_LOCK_MS / 1000) * nextAttempts,
        );
        setLockRemaining(waitSeconds);
      }
      setError(signInError instanceof Error ? signInError.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-card border border-line bg-panel p-6 shadow-lift sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex items-center gap-2.5">
            <img
              src={site.profile.image}
              alt=""
              className="h-9 w-9 rounded-full border border-accent/30 object-cover"
              loading="lazy"
            />
            <span className="text-left">
              <span className="block text-[13px] font-semibold leading-tight">{site.owner}</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
                Admin
              </span>
            </span>
          </span>
        </div>
        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.18em] text-accent">AT Tech</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em]">
          Admin dashboard
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Sign in with the authorized admin account. There is no public registration.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-[13px] font-medium">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              className="field"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-medium">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              className="field"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-btn border border-danger/25 bg-danger/[0.06] px-3.5 py-2.5 text-xs text-danger">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={locked}>
            {locked ? `Try again in ${remainingSeconds}s` : 'Sign in'}
          </Button>
        </form>

        <p className="mt-5 text-[11px] leading-relaxed text-muted">
          Sessions expire automatically and can be ended with “Sign out”. Repeated failed attempts
          are slowed down, and Supabase also rate-limits sign-in requests.
        </p>
      </div>
    </div>
  );
}
