import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell />
    </MemoryRouter>,
  );
}

const routes: Array<[string, string]> = [
  ['/', 'Building Digital Experiences That Matter.'],
  ['/about', 'A developer focused on useful, well-built software.'],
  ['/skills', 'The tools I actually use.'],
  ['/services', 'Development services, scoped around the work.'],
  ['/projects', 'Public work, described honestly.'],
  ['/contact', "Let's build something useful."],
  ['/projects/at-tech-portfolio', 'AT Tech Portfolio'],
];

describe('routing', () => {
  it.each(routes)('renders %s with its own page heading', (path, heading) => {
    renderRoute(path);

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('updates the document title per page and marks the active nav item', () => {
    renderRoute('/about');

    expect(document.title).toBe('About Ayaan Tabani | AT Tech');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Skills' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('navigates between pages through the header', async () => {
    const user = userEvent.setup();
    renderRoute('/');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    await user.click(within(nav).getByRole('link', { name: 'Projects' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Public work, described honestly.' }),
    ).toBeInTheDocument();
  });

  it('renders a noindex 404 page for unknown routes', () => {
    renderRoute('/not-a-real-page');

    expect(
      screen.getByRole('heading', { level: 1, name: 'This page could not be found.' }),
    ).toBeInTheDocument();
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    );
  });
});
