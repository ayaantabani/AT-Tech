import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAdminDataCache } from '../src/admin/lib/adminDataCache';
import type { MessagesResponse } from '../src/admin/lib/types';

const mocks = vi.hoisted(() => ({
  adminFetch: vi.fn(),
}));

vi.mock('../src/admin/lib/api', () => ({
  adminFetch: mocks.adminFetch,
}));

import { MessagesPage } from '../src/admin/pages/MessagesPage';

const listResponse: MessagesResponse = {
  messages: [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Ayaan Tabani',
      email: 'ayaan@example.com',
      subject: 'First message',
      message: 'Hello from the first message.',
      project_type: 'Website development',
      budget: 'Small project',
      email_status: 'sent',
      email_error: null,
      is_read: false,
      created_at: '2026-12-18T10:00:00Z',
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Test Sender',
      email: 'sender@example.com',
      subject: 'Second message',
      message: 'Hello from the second message.',
      project_type: null,
      budget: null,
      email_status: 'failed',
      email_error: 'provider down',
      is_read: true,
      created_at: '2026-12-17T10:00:00Z',
    },
  ],
  pagination: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
  filters: { status: 'all', search: '', from: '', to: '' },
};

function mockApi(options: { totalPages?: number } = {}) {
  mocks.adminFetch.mockImplementation((path: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') return Promise.resolve({ message: { id: 'x', is_read: true } });
    if (init?.method === 'DELETE') return Promise.resolve({ deleted: true });
    if (path.includes('page=2')) {
      return Promise.resolve({
        ...listResponse,
        pagination: { page: 2, pageSize: 20, total: 2, totalPages: options.totalPages ?? 2 },
      });
    }
    return Promise.resolve({
      ...listResponse,
      pagination: { ...listResponse.pagination, totalPages: options.totalPages ?? 1 },
    });
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <MessagesPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  clearAdminDataCache();
  mocks.adminFetch.mockReset();
});

describe('MessagesPage (mocked API)', () => {
  it('renders the message list with delivery status and full details', async () => {
    mockApi();
    renderPage();

    expect(await screen.findByText('First message')).toBeInTheDocument();
    expect(screen.getByText('Second message')).toBeInTheDocument();
    expect(screen.getByText('email sent')).toBeInTheDocument();
    expect(screen.getByText('email failed')).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'View details' })[0] as HTMLElement);

    expect(screen.getByText('Hello from the first message.')).toBeInTheDocument();
    expect(screen.getByText('Website development')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ayaan@example.com' })).toBeInTheDocument();
  });

  it('marks a message as read through the API', async () => {
    mockApi();
    renderPage();
    await screen.findByText('First message');

    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'Mark read' })[0] as HTMLElement);

    await waitFor(() =>
      expect(mocks.adminFetch).toHaveBeenCalledWith(
        '/api/admin/messages/11111111-1111-4111-8111-111111111111',
        expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ isRead: true }) }),
      ),
    );
  });

  it('deletes a message only after confirmation', async () => {
    mockApi();
    renderPage();
    await screen.findByText('First message');

    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0] as HTMLElement);

    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(mocks.adminFetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/api/admin/messages/11111111-1111-4111-8111-111111111111'),
      expect.objectContaining({ method: 'DELETE' }),
    );

    await user.click(screen.getByRole('button', { name: 'Delete message' }));

    await waitFor(() =>
      expect(mocks.adminFetch).toHaveBeenCalledWith(
        '/api/admin/messages/11111111-1111-4111-8111-111111111111',
        expect.objectContaining({ method: 'DELETE' }),
      ),
    );
  });

  it('applies status and search filters to the request', async () => {
    mockApi();
    renderPage();
    await screen.findByText('First message');

    const user = userEvent.setup();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Message status' }), 'unread');
    await user.type(screen.getByRole('searchbox', { name: 'Search messages' }), 'ayaan');
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    await waitFor(() => {
      const paths = mocks.adminFetch.mock.calls.map((call) => String(call[0]));
      expect(paths.some((path) => path.includes('status=unread') && path.includes('search=ayaan'))).toBe(
        true,
      );
    });
  });

  it('moves to the next page', async () => {
    mockApi({ totalPages: 2 });
    renderPage();
    await screen.findByText('First message');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => {
      const paths = mocks.adminFetch.mock.calls.map((call) => String(call[0]));
      expect(paths.some((path) => path.includes('page=2'))).toBe(true);
    });
  });
});
