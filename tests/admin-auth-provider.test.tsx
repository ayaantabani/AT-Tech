import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@supabase/supabase-js';
import { clearAdminDataCache, getCachedAdminData, setCachedAdminData } from '../src/admin/lib/adminDataCache';
import { cacheAdminVerification, isAdminVerificationCached } from '../src/admin/lib/adminVerification';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(),
  unsubscribe: vi.fn(),
  callback: null as unknown,
}));

vi.mock('../src/admin/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: mocks.getSession,
      signInWithPassword: mocks.signInWithPassword,
      signOut: mocks.signOut,
      onAuthStateChange: mocks.onAuthStateChange,
    },
  },
}));

import { AdminAuthProvider, useAdminAuth } from '../src/admin/auth';

function session(userId: string, email: string): Session {
  return { user: { id: userId, email } } as unknown as Session;
}

function Probe() {
  const { status, session: current, signIn, signOut } = useAdminAuth();
  return (
    <div>
      <p data-testid="status">{status}</p>
      <p data-testid="user">{current?.user.email ?? 'none'}</p>
      <button
        onClick={() =>
          void signIn('admin@example.com', 'wrong-password').catch((error: Error) => {
            document.title = error.message;
          })
        }
      >
        signin
      </button>
      <button onClick={() => void signOut()}>signout</button>
    </div>
  );
}

function renderProvider() {
  return render(
    <AdminAuthProvider>
      <Probe />
    </AdminAuthProvider>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  clearAdminDataCache();
  mocks.getSession.mockReset();
  mocks.signInWithPassword.mockReset();
  mocks.signOut.mockReset();
  mocks.onAuthStateChange.mockReset();
  mocks.unsubscribe.mockReset();
  mocks.onAuthStateChange.mockImplementation((callback: unknown) => {
    mocks.callback = callback;
    return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
  });
});

describe('AdminAuthProvider', () => {
  it('starts signed out when there is no session', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } });

    renderProvider();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-out'));
    expect(screen.getByTestId('user')).toHaveTextContent('none');
  });

  it('restores an existing session', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: session('user-a', 'a@example.com') } });

    renderProvider();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-in'));
    expect(screen.getByTestId('user')).toHaveTextContent('a@example.com');
  });

  it('reports a failed sign-in without changing the session', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    mocks.signInWithPassword.mockResolvedValue({
      error: { message: 'Invalid login credentials' },
    });

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-out'));

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'signin' }));

    await waitFor(() => expect(document.title).toBe('Invalid login credentials'));
    expect(screen.getByTestId('status')).toHaveTextContent('signed-out');
  });

  it('clears user-scoped caches on sign out', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: session('user-a', 'a@example.com') } });
    mocks.signOut.mockResolvedValue({});
    cacheAdminVerification('user-a');
    setCachedAdminData('/api/admin/stats', { downloads: 5 });

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-in'));

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'signout' }));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-out'));
    expect(isAdminVerificationCached('user-a')).toBe(false);
    expect(getCachedAdminData('/api/admin/stats')).toBeUndefined();
  });

  it('clears caches when the authenticated user changes', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: session('user-a', 'a@example.com') } });

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-in'));

    cacheAdminVerification('user-a');
    setCachedAdminData('/api/admin/messages', { total: 1 });

    const callback = mocks.callback as (event: string, next: Session | null) => void;
    await act(async () => {
      callback('SIGNED_IN', session('user-b', 'b@example.com'));
    });

    expect(isAdminVerificationCached('user-a')).toBe(false);
    expect(getCachedAdminData('/api/admin/messages')).toBeUndefined();
    expect(screen.getByTestId('user')).toHaveTextContent('b@example.com');
  });

  it('keeps caches for a token refresh of the same user', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: session('user-a', 'a@example.com') } });

    renderProvider();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('signed-in'));

    cacheAdminVerification('user-a');
    const callback = mocks.callback as (event: string, next: Session | null) => void;
    await act(async () => {
      callback('TOKEN_REFRESHED', session('user-a', 'a@example.com'));
    });

    expect(isAdminVerificationCached('user-a')).toBe(true);
  });
});
