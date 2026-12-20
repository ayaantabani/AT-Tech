import type { SkillCategory, SkillLearningStatus } from '../types';

/**
 * Skills confirmed by the owner.
 *
 * Proficiency levels are intentionally `null` until the owner confirms them.
 * Fill in 'beginner' | 'learning' | 'intermediate' | 'advanced' per skill -
 * the UI never guesses a level and never shows percentage bars.
 *
 * `status` separates technologies that were studied earlier ('studied')
 * from ones being learned right now ('learning').
 *
 * Note: pip is Python package-management tooling, not a programming
 * language. It is deliberately not listed as a language skill.
 */
export const skills: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    description: 'Component-driven interfaces and responsive layouts.',
    icon: 'monitor',
    items: [
      {
        name: 'React',
        status: 'studied',
        level: null,
        usage: 'Building component-based interfaces and interactive pages.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'TypeScript',
        status: 'studied',
        level: null,
        usage: 'Typed application code, component props, and shared data models.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'Tailwind CSS',
        status: 'studied',
        level: null,
        usage: 'Utility-first styling with a consistent design system.',
        project: 'at-tech-portfolio',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    description: 'Server-side foundations, developed through practical project work.',
    icon: 'server',
    items: [
      {
        name: 'Node.js',
        status: 'studied',
        level: null,
        usage: 'Server-side JavaScript and tooling for web applications.',
      },
      {
        name: 'Laravel',
        status: 'studied',
        level: null,
        usage: 'PHP web application framework.',
      },
      {
        name: 'PHP',
        status: 'studied',
        level: null,
        usage: 'Server-side scripting for web applications.',
      },
    ],
  },
  {
    id: 'languages',
    title: 'Programming Languages',
    description: 'Languages used across front-end, back-end, and data work.',
    icon: 'code',
    items: [
      {
        name: 'Java',
        status: 'studied',
        level: null,
        usage: 'Object-oriented programming.',
      },
      {
        name: 'Python',
        status: 'studied',
        level: null,
        usage: 'Programming language for scripting and back-end work.',
      },
      {
        name: 'PHP',
        status: 'studied',
        level: null,
        usage: 'Server-side web development.',
      },
      {
        name: 'JavaScript',
        status: 'studied',
        level: null,
        usage: 'Browser and Node.js development.',
      },
      {
        name: 'TypeScript',
        status: 'studied',
        level: null,
        usage: 'Typed superset of JavaScript for application code.',
        project: 'at-tech-portfolio',
      },
    ],
  },
  {
    id: 'data-ml',
    title: 'Data & Machine Learning',
    description: 'Data processing, analysis, and visualization - currently learning.',
    icon: 'database',
    items: [
      {
        name: 'Hadoop',
        status: 'learning',
        level: null,
        usage: 'Big-data processing ecosystem.',
      },
      {
        name: 'Machine Learning',
        status: 'learning',
        level: null,
        usage: 'Core concepts and workflows for learning from data.',
      },
      {
        name: 'Tableau',
        status: 'learning',
        level: null,
        usage: 'Data visualization and dashboards.',
      },
    ],
  },
];

export const skillNote =
  'No percentage ratings. Levels are marked "To confirm" until the owner verifies them, and only technologies used in real work are listed.';

export const skillLevels = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'learning', label: 'Learning' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
] as const;

export const skillLearningStatuses: Array<{ id: SkillLearningStatus; label: string }> = [
  { id: 'studied', label: 'Previously studied' },
  { id: 'learning', label: 'Currently learning' },
];
