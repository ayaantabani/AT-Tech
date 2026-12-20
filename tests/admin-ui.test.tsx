import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AdminApp from '../src/admin/AdminApp';
import { BarChart } from '../src/admin/components';

// Keep this test independent of local .env files: pretend Supabase is unconfigured.
vi.mock('../src/admin/lib/supabase', () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('admin dashboard shell', () => {
  it('shows a configuration notice when Supabase env vars are missing', () => {
    renderAdmin();

    expect(
      screen.getByRole('heading', { name: /admin dashboard needs configuration/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('VITE_SUPABASE_URL')).toBeInTheDocument();
    expect(screen.getByText('VITE_API_BASE_URL')).toBeInTheDocument();
  });
});

describe('admin charts', () => {
  it('renders an empty state when there is no data', () => {
    render(<BarChart title="Daily downloads" data={[]} />);
    expect(screen.getByText('No data yet.')).toBeInTheDocument();
  });

  it('renders zero values honestly instead of hiding them', () => {
    render(
      <BarChart
        title="Daily downloads"
        data={[{ label: '2026-12-17', count: 0 }]}
        formatLabel={(label) => `day ${label}`}
      />,
    );
    expect(screen.getByText('day 2026-12-17')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
