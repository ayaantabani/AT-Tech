import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAdminDataCache } from '../src/admin/lib/adminDataCache';

const mocks = vi.hoisted(() => ({
  adminFetch: vi.fn(),
}));

vi.mock('../src/admin/lib/api', () => ({
  adminFetch: mocks.adminFetch,
}));

import { useAdminData } from '../src/admin/lib/useAdminData';

function Probe({ path }: { path: string | null }) {
  const { state, reload } = useAdminData<{ value: number }>(path);
  return (
    <div>
      <p data-testid="status">{state.status}</p>
      {state.status === 'ready' ? <p data-testid="value">{state.data.value}</p> : null}
      {state.status === 'error' ? <p data-testid="error">{state.message}</p> : null}
      <button onClick={reload}>reload</button>
    </div>
  );
}

beforeEach(() => {
  clearAdminDataCache();
  mocks.adminFetch.mockReset();
});

describe('useAdminData', () => {
  it('loads data and serves the 30-second cache on remount', async () => {
    mocks.adminFetch.mockResolvedValue({ value: 1 });

    const { unmount } = render(<Probe path="/api/admin/stats" />);
    expect(screen.getByTestId('status')).toHaveTextContent('loading');
    expect(await screen.findByTestId('value')).toHaveTextContent('1');
    expect(mocks.adminFetch).toHaveBeenCalledTimes(1);
    unmount();

    mocks.adminFetch.mockResolvedValue({ value: 2 });
    render(<Probe path="/api/admin/stats" />);

    expect(await screen.findByTestId('value')).toHaveTextContent('1');
    expect(mocks.adminFetch).toHaveBeenCalledTimes(1);
  });

  it('bypasses the cache after reload()', async () => {
    mocks.adminFetch
      .mockResolvedValueOnce({ value: 1 })
      .mockResolvedValueOnce({ value: 2 });

    render(<Probe path="/api/admin/reload-test" />);
    expect(await screen.findByTestId('value')).toHaveTextContent('1');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'reload' }));

    await waitFor(() => expect(screen.getByTestId('value')).toHaveTextContent('2'));
    expect(mocks.adminFetch).toHaveBeenCalledTimes(2);
  });

  it('shows API errors without leaving cached data on screen', async () => {
    mocks.adminFetch.mockRejectedValue(new Error('Session expired.'));

    render(<Probe path="/api/admin/error-test" />);

    expect(await screen.findByTestId('error')).toHaveTextContent('Session expired.');
    expect(screen.queryByTestId('value')).not.toBeInTheDocument();
  });

  it('aborts the in-flight request on unmount', async () => {
    let signal: AbortSignal | undefined;
    mocks.adminFetch.mockImplementation((_path: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return new Promise(() => {});
    });

    const { unmount } = render(<Probe path="/api/admin/slow" />);
    await waitFor(() => expect(signal).toBeDefined());
    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
