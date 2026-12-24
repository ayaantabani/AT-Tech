import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import { ProjectCard } from '../src/components/projects/ProjectCard';
import { publicProjects } from '../src/config/projects';
import type { Project } from '../src/types';

function projectBySlug(slug: string): Project {
  const project = publicProjects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Missing project fixture: ${slug}`);
  return project;
}

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell />
    </MemoryRouter>,
  );
}

function renderCard(project: Project) {
  return render(
    <MemoryRouter>
      <ProjectCard project={project} />
    </MemoryRouter>,
  );
}

describe('project cards', () => {
  it('keeps GitHub and ZIP download as separate verified actions', () => {
    const project = projectBySlug('earthscape');
    renderCard(project);

    expect(screen.getByRole('heading', { name: project.name })).toBeInTheDocument();
    expect(screen.getByText(project.statusLabel)).toBeInTheDocument();

    const github = screen.getByRole('link', { name: /github repository/i });
    expect(github).toHaveAttribute(
      'href',
      'https://github.com/ayaantabani/fantastic-octo-potato',
    );

    const download = screen.getByRole('link', { name: /download zip/i });
    expect(download).toHaveAttribute(
      'href',
      'https://raw.githubusercontent.com/ayaantabani/fantastic-octo-potato/main/earthscape-climate-agency-main.zip',
    );
  });

  it('shows the live AT Tech Portfolio with a real preview and real links', () => {
    const project = projectBySlug('at-tech-portfolio');
    renderCard(project);

    expect(project.image).toBe('/og-image.png');
    expect(screen.getByRole('img', { name: /AT Tech portfolio website preview/i })).toBeInTheDocument();
    expect(screen.queryByText(/preview placeholder/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github repository/i })).toHaveAttribute(
      'href',
      'https://github.com/ayaantabani/AT-Tech',
    );
    expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
      'href',
      'https://at-tech-portfolio.vercel.app/',
    );
    expect(screen.queryByRole('link', { name: /download zip/i })).not.toBeInTheDocument();
  });

  it('renders a live demo link only when one is configured', () => {
    const withLive: Project = {
      ...projectBySlug('earthscape'),
      links: { ...projectBySlug('earthscape').links, live: 'https://earthscape.example.com' },
    };
    renderCard(withLive);

    expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
      'href',
      'https://earthscape.example.com',
    );
  });

  it('lists every public project on the projects page', () => {
    renderRoute('/projects');

    for (const project of publicProjects) {
      expect(screen.getByRole('heading', { name: project.name })).toBeInTheDocument();
    }
    expect(document.querySelector('a[href="/projects/earthscape"]')).not.toBeNull();
  });

  it('configures the four verified repositories with separate GitHub and ZIP actions', () => {
    const slugs = ['earthscape', 'physiolens', 'karnel-travel-guide', 'plantpal'];

    for (const slug of slugs) {
      const project = projectBySlug(slug);
      expect(project.links.github).toMatch(/^https:\/\/github\.com\/ayaantabani\//);
      expect(project.download).toBeDefined();
      expect(project.download?.url).toMatch(
        /^https:\/\/raw\.githubusercontent\.com\/ayaantabani\//,
      );
      expect(project.download?.url).not.toBe(project.links.github);
      expect(project.download?.url.endsWith('.zip')).toBe(true);
      expect(decodeURIComponent(project.download?.url ?? '').endsWith(
        project.download?.fileName ?? 'never',
      )).toBe(true);
      expect(project.links.live).toBe('');
    }

    expect(projectBySlug('physiolens').download?.fileName).toBe(
      'physiolens-main design by ATtech.zip',
    );
    expect(projectBySlug('karnel-travel-guide').download?.url).toContain(
      'karnel-travel-guide-main%20design%20by%20ATtech.zip',
    );
    expect(projectBySlug('plantpal').download?.url).toContain(
      'plantpal-main%20design%20by%20ATtech.zip',
    );
  });

  it('renders both GitHub and download actions on each verified project card', () => {
    for (const project of publicProjects.filter((item) => item.download)) {
      const { unmount } = renderCard(project);

      expect(screen.getByRole('link', { name: /github repository/i })).toHaveAttribute(
        'href',
        project.links.github,
      );
      expect(screen.getByRole('link', { name: /download zip/i })).toHaveAttribute(
        'href',
        project.download?.url,
      );
      unmount();
    }
  });
});

describe('project detail pages', () => {
  it.each(publicProjects.map((project) => [project.slug, project.name]))(
    'renders the detail route for %s',
    (slug, name) => {
      renderRoute(`/projects/${slug}`);

      expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument();
      expect(
        screen.getAllByRole('link', { name: /back to projects/i })[0],
      ).toHaveAttribute('href', '/projects');
    },
  );

  it('renders the complete case study for a verified project', () => {
    const project = projectBySlug('earthscape');
    renderRoute(`/projects/${project.slug}`);

    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The problem' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Main features' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Challenges & solutions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'System requirements' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Installation & setup' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Screenshots' })).toBeInTheDocument();

    for (const feature of project.features) {
      expect(screen.getByText(feature)).toBeInTheDocument();
    }
    expect(screen.getByText(/pip install -r requirements\.txt/)).toBeInTheDocument();
    expect(screen.getAllByText('Full source available').length).toBeGreaterThan(0);
  });

  it('labels source repositories and encodes spaces in download URLs', () => {
    renderRoute('/projects/physiolens');

    expect(screen.getAllByText('Source + ZIP available').length).toBeGreaterThan(0);

    const download = screen.getByRole('link', { name: /download zip/i });
    expect(download).toHaveAttribute(
      'href',
      'https://raw.githubusercontent.com/ayaantabani/PhysioLens/main/physiolens-main%20design%20by%20ATtech.zip',
    );

    expect(screen.queryByRole('link', { name: /live demo/i })).not.toBeInTheDocument();
    expect(screen.getByText('No live demo is published for this project.')).toBeInTheDocument();
  });

  it('links each project archive to its own repository', () => {
    for (const project of publicProjects.filter((item) => item.download)) {
      const { unmount } = renderRoute(`/projects/${project.slug}`);
      const download = screen.getByRole('link', { name: /download zip/i });
      expect(download).toHaveAttribute('href', project.download?.url);
      unmount();
    }
  });

  it('shows the 404 page for an unknown project slug', () => {
    renderRoute('/projects/does-not-exist');

    expect(
      screen.getByRole('heading', { level: 1, name: 'This page could not be found.' }),
    ).toBeInTheDocument();
  });
});
