import type { SkillCategory, SkillLearningStatus } from '../types';

/**
 * Skills used across Ayaan Tabani's projects (see /projects), plus
 * technologies studied at Aptech. No percentage ratings and no guessed
 * proficiency levels: `level` stays null and the UI shows how each
 * technology is used instead.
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
        name: 'JavaScript',
        status: 'studied',
        level: null,
        usage: 'Browser development and interactive page behaviour.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'Tailwind CSS',
        status: 'studied',
        level: null,
        usage: 'Utility-first styling with a consistent design system.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'HTML5',
        status: 'studied',
        level: null,
        usage: 'Semantic page structure and accessible markup.',
      },
      {
        name: 'CSS3',
        status: 'studied',
        level: null,
        usage: 'Responsive layouts, styling, and animations.',
      },
      {
        name: 'Vite',
        status: 'studied',
        level: null,
        usage: 'Fast development server and production builds.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'Razor',
        status: 'studied',
        level: null,
        usage: 'Server-rendered views in ASP.NET Core MVC.',
        project: 'karnel-travel-guide',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    description: 'Server-side development through practical project work.',
    icon: 'server',
    items: [
      {
        name: 'ASP.NET Core',
        status: 'studied',
        level: null,
        usage: 'MVC web applications with C# and Razor views.',
        project: 'karnel-travel-guide',
      },
      {
        name: 'C#',
        status: 'studied',
        level: null,
        usage: 'Backend logic for ASP.NET Core applications.',
        project: 'karnel-travel-guide',
      },
      {
        name: 'PHP',
        status: 'studied',
        level: null,
        usage: 'Server-side scripting and REST APIs.',
        project: 'plantpal',
      },
      {
        name: 'Laravel',
        status: 'studied',
        level: null,
        usage: 'PHP web application framework.',
      },
      {
        name: 'Node.js',
        status: 'studied',
        level: null,
        usage: 'Server-side JavaScript and tooling for web applications.',
      },
      {
        name: 'Python',
        status: 'studied',
        level: null,
        usage: 'Scripting, data work, and dashboard backends.',
        project: 'earthscape',
      },
      {
        name: 'REST API',
        status: 'studied',
        level: null,
        usage: 'Designing and consuming API endpoints for web and mobile apps.',
        project: 'plantpal',
      },
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile Development',
    description: 'Cross-platform mobile apps.',
    icon: 'sparkles',
    items: [
      {
        name: 'Flutter',
        status: 'studied',
        level: null,
        usage: 'Cross-platform mobile app development.',
        project: 'plantpal',
      },
      {
        name: 'Dart',
        status: 'studied',
        level: null,
        usage: 'Language used to build Flutter applications.',
        project: 'plantpal',
      },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    description: 'Storing and querying application data.',
    icon: 'database',
    items: [
      {
        name: 'MySQL',
        status: 'studied',
        level: null,
        usage: 'Relational database for PHP and mobile backends.',
        project: 'plantpal',
      },
      {
        name: 'SQL Server',
        status: 'studied',
        level: null,
        usage: 'Relational database for ASP.NET Core applications.',
        project: 'karnel-travel-guide',
      },
      {
        name: 'Supabase',
        status: 'studied',
        level: null,
        usage: 'Hosted Postgres backend for web applications.',
        project: 'at-tech-portfolio',
      },
      {
        name: 'MongoDB',
        status: 'studied',
        level: null,
        usage: 'Document database used with Node.js for server-side data features.',
      },
    ],
  },
  {
    id: 'data-ai',
    title: 'Data & AI',
    description: 'Data processing, visualization, and computer vision from project work.',
    icon: 'database',
    items: [
      {
        name: 'Streamlit',
        status: 'studied',
        level: null,
        usage: 'Interactive Python data dashboards.',
        project: 'earthscape',
      },
      {
        name: 'Plotly',
        status: 'studied',
        level: null,
        usage: 'Interactive charts and data visualization.',
        project: 'earthscape',
      },
      {
        name: 'pandas',
        status: 'studied',
        level: null,
        usage: 'Cleaning and analysing tabular data.',
        project: 'earthscape',
      },
      {
        name: 'NumPy',
        status: 'studied',
        level: null,
        usage: 'Numerical computing for data analysis.',
        project: 'earthscape',
      },
      {
        name: 'Hadoop',
        status: 'studied',
        level: null,
        usage: 'Big-data processing with MapReduce.',
        project: 'earthscape',
      },
      {
        name: 'OpenCV',
        status: 'studied',
        level: null,
        usage: 'Camera capture and image processing.',
        project: 'physiolens',
      },
      {
        name: 'MediaPipe',
        status: 'studied',
        level: null,
        usage: 'Face and landmark tracking for vision prototypes.',
        project: 'physiolens',
      },
      {
        name: 'Dash',
        status: 'studied',
        level: null,
        usage: 'Python dashboards for live data display.',
        project: 'physiolens',
      },
      {
        name: 'Machine Learning',
        status: 'learning',
        level: null,
        usage: 'Anomaly detection and core ML concepts from project work.',
        project: 'earthscape',
      },
      {
        name: 'Tableau',
        status: 'learning',
        level: null,
        usage: 'Data visualization and dashboards.',
      },
    ],
  },
  {
    id: 'languages-tools',
    title: 'Languages & Tools',
    description: 'Languages studied and everyday development tools.',
    icon: 'code',
    items: [
      {
        name: 'Java',
        status: 'studied',
        level: null,
        usage: 'Object-oriented programming.',
      },
      {
        name: 'C++',
        status: 'learning',
        level: null,
        usage: 'Currently learning with a practical, project-first approach.',
      },
      {
        name: 'Git',
        status: 'studied',
        level: null,
        usage: 'Version control for every project.',
      },
      {
        name: 'GitHub',
        status: 'studied',
        level: null,
        usage: 'Hosting, reviewing, and presenting project code.',
      },
    ],
  },
];

export const skillNote =
  'No percentage ratings. Only technologies used in my projects or current study are listed, with a note on how each one is used.';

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
