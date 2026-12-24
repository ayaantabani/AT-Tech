import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import { services } from '../src/config/services';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell />
    </MemoryRouter>,
  );
}

describe('services page', () => {
  it('renders every enabled service with an inquiry action', () => {
    renderRoute('/services');

    const enabled = services.filter((service) => service.enabled);
    expect(enabled).toHaveLength(20);
    expect(screen.getAllByRole('article')).toHaveLength(enabled.length);

    for (const service of enabled) {
      expect(
        screen.getByRole('link', { name: `Inquire about ${service.title}` }),
      ).toBeInTheDocument();
    }
  });

  it('gives every enabled service technology tags', () => {
    for (const service of services.filter((item) => item.enabled)) {
      expect(service.technologies.length, service.title).toBeGreaterThan(0);
    }
  });

  it('explains the six-step working process', () => {
    renderRoute('/services');

    expect(screen.getByRole('heading', { name: /straightforward path/i })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(6);
    expect(screen.getByText('Requirement Discussion')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
  });

  it('navigates to contact with the service subject prefilled', async () => {
    const user = userEvent.setup();
    renderRoute('/services');

    await user.click(
      screen.getByRole('link', { name: 'Inquire about Business Website Development' }),
    );

    expect(
      screen.getByRole('heading', { level: 1, name: "Let's build something useful." }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^subject/i })).toHaveValue(
      'Project inquiry - Business Website Development',
    );
  });
});
