import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '../src/hooks/useTheme';
import { ThemeToggle } from '../src/components/ui/ThemeToggle';

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

describe('ThemeToggle', () => {
  it('switches themes, applies the document class, and persists the choice', async () => {
    const user = userEvent.setup();
    renderToggle();

    const toggle = screen.getByRole('button', { name: /switch to dark theme/i });
    await user.click(toggle);

    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem('at-tech-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument();
  });

  it('restores a stored theme on a new mount', async () => {
    window.localStorage.setItem('at-tech-theme', 'dark');
    renderToggle();

    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument();
  });

  it('falls back to the system preference when storage is empty', () => {
    renderToggle();

    expect(document.documentElement).not.toHaveClass('dark');
    expect(screen.getByRole('button', { name: /switch to dark theme/i })).toBeInTheDocument();
  });
});
