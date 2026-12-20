import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Logo } from '../src/components/ui/Logo';
import { Process } from '../src/sections/Process';

describe('accessible structure', () => {
  it('renders the six process steps as direct list items of one ordered list', () => {
    render(
      <MemoryRouter>
        <Process />
      </MemoryRouter>,
    );

    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list.children).toHaveLength(6);
    expect(
      Array.from(list.children).every((child) => child.tagName === 'LI'),
    ).toBe(true);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('gives the full brand link a name that includes its visible tagline', () => {
    render(
      <MemoryRouter>
        <Logo withTagline />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', {
        name: 'AT Tech Software Developer Back to top',
      }),
    ).toHaveAttribute('href', '/');
  });
});
