import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import { education } from '../src/config/education';

function renderAbout() {
  render(
    <MemoryRouter initialEntries={['/about']}>
      <AppShell />
    </MemoryRouter>,
  );
}

function educationRegion(): HTMLElement {
  const heading = screen.getByRole('heading', { name: 'A structured timeline.' });
  const section = heading.closest('section');
  if (!section) throw new Error('Education section not found.');
  return section as HTMLElement;
}

describe('education timeline', () => {
  it('lists the records in chronological order', () => {
    renderAbout();

    expect(education.map((record) => record.id)).toEqual([
      'matriculation',
      'intermediate',
      'aptech-adse',
      'bachelors-degree',
    ]);

    const items = within(educationRegion()).getAllByRole('listitem');
    expect(items).toHaveLength(4);

    const texts = items.map((item) => item.textContent ?? '');
    expect(texts[0]).toMatch(/Matriculation/);
    expect(texts[1]).toMatch(/Intermediate/);
    expect(texts[2]).toMatch(/ADSE/);
    expect(texts[3]).toMatch(/BS Software Engineering/);
  });

  it('shows clear statuses and only verified details', () => {
    renderAbout();

    const region = educationRegion();

    expect(education.map((record) => record.status)).toEqual([
      'completed',
      'completed',
      'in-progress',
      'planned',
    ]);
    expect(within(region).getAllByText('Completed')).toHaveLength(2);
    expect(within(region).getByText('In Progress')).toBeInTheDocument();
    expect(within(region).getByText('Planned')).toBeInTheDocument();

    expect(within(region).getAllByText('Computer Science')).toHaveLength(2);
    expect(
      within(region).getByText(/all semesters are completed except the final semester/i),
    ).toBeInTheDocument();
    expect(within(region).getByText(/planned after completing aptech adse/i)).toBeInTheDocument();

    // No invented institutions, dates, grades, marks, or certificates.
    expect(within(region).getAllByText('Institution not provided yet')).toHaveLength(3);
    expect(within(region).getAllByText('Dates not provided')).toHaveLength(4);
    expect(region.textContent).not.toMatch(/\b(grade|grades|marks|certificate|certificates)\b/i);
  });
});
