import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import { skills } from '../src/config/skills';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell />
    </MemoryRouter>,
  );
}

describe('skills page', () => {
  it('lists the confirmed categories with their technologies', () => {
    renderRoute('/skills');

    const expected: Record<string, string[]> = {
      'Frontend Development': ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Vite', 'Razor'],
      'Backend Development': ['ASP.NET Core', 'C#', 'PHP', 'Laravel', 'Node.js', 'Python', 'REST API'],
      'Mobile Development': ['Flutter', 'Dart'],
      Databases: ['MySQL', 'SQL Server', 'Supabase', 'MongoDB'],
      'Data & AI': ['Streamlit', 'Plotly', 'pandas', 'NumPy', 'Hadoop', 'OpenCV', 'MediaPipe', 'Dash', 'Machine Learning', 'Tableau'],
      'Languages & Tools': ['Java', 'C++', 'Git', 'GitHub'],
    };

    expect(skills.map((category) => category.title)).toEqual(Object.keys(expected));

    for (const [title, technologies] of Object.entries(expected)) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
      for (const technology of technologies) {
        expect(
          screen.getAllByRole('heading', { level: 4, name: technology }).length,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('distinguishes previously studied technologies from current learning', () => {
    renderRoute('/skills');

    const learning = skills
      .flatMap((category) => category.items)
      .filter((item) => item.status === 'learning')
      .map((item) => item.name);
    expect(learning.sort()).toEqual(['C++', 'Machine Learning', 'Tableau']);

    for (const name of learning) {
      const heading = screen.getByRole('heading', { level: 4, name });
      expect(heading.closest('li')?.textContent).toMatch(/Currently learning/);
    }

    const react = screen.getByRole('heading', { level: 4, name: 'React' });
    expect(react.closest('li')?.textContent).toMatch(/Previously studied/);

    const allSkillHeadings = screen.getAllByRole('heading', { level: 4 });
    const totalSkills = skills.reduce((total, category) => total + category.items.length, 0);
    expect(allSkillHeadings).toHaveLength(totalSkills);
    for (const heading of allSkillHeadings) {
      expect(heading.closest('li')?.textContent).toMatch(
        /(Previously studied|Currently learning)/,
      );
    }
  });

  it('shows no unconfirmed level badges', () => {
    renderRoute('/skills');

    expect(screen.queryByText('To confirm')).not.toBeInTheDocument();
  });

  it('shows the proficiency scale without percentage ratings', () => {
    renderRoute('/skills');

    expect(screen.getByText('Beginner')).toBeInTheDocument();
    expect(screen.getByText('Learning')).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('Advanced')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\d+\s*%/);
  });

  it('does not treat pip as a programming language', () => {
    renderRoute('/skills');

    const languages = skills.find((category) => category.id === 'languages-tools');
    expect(languages?.items.map((item) => item.name)).not.toContain('pip');
    expect(screen.queryByRole('heading', { level: 4, name: 'pip' })).not.toBeInTheDocument();
  });

  it('links skills to a related public project when one exists', () => {
    renderRoute('/skills');

    expect(screen.getAllByText(/used in AT Tech Portfolio/i).length).toBeGreaterThan(0);
  });
});
