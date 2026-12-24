import { render, screen } from '@testing-library/react';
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

describe('contact page', () => {
  it('shows the real contact channels and hides unconfigured ones', () => {
    renderRoute('/contact');

    expect(document.querySelector('a[href="mailto:ayaantabani606@gmail.com"]')).not.toBeNull();
    expect(document.querySelector('a[href="https://github.com/ayaantabani"]')).not.toBeNull();

    // Mobile and WhatsApp are real links with the +92 country code.
    expect(screen.getAllByText('+92 328 2847956').length).toBeGreaterThanOrEqual(1);
    expect(document.querySelector('a[href="tel:+923282847956"]')).not.toBeNull();
    expect(document.querySelector('a[href^="https://wa.me/923282847956"]')).not.toBeNull();
    expect(
      document.querySelector('a[href="https://www.fiverr.com/ayaantabani781"]'),
    ).not.toBeNull();

    // LinkedIn stays hidden until a real URL exists.
    expect(screen.queryByText('LinkedIn')).not.toBeInTheDocument();

    expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
  });

  it('provides the extended inquiry form', () => {
    renderRoute('/contact');

    expect(screen.getByRole('combobox', { name: /project or service type/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /budget range/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
  });
});
