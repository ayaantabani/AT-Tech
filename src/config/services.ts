import type { Service } from '../types';

/**
 * Service catalog.
 *
 * Availability is configured per service:
 *   'available'   - ready to take on now
 *   'on-request'  - discussed and confirmed case by case (default)
 *   'coming-soon' - not offered yet
 *
 * Set `enabled: false` to hide a service without deleting it. Only confirm
 * capabilities you can actually deliver.
 */
export const services: Service[] = [
  {
    id: 'business-website-development',
    title: 'Business Website Development',
    description:
      'A clear, professional website that explains what your business does and makes it easy for customers to contact you.',
    deliverables: [
      'A multi-section business website',
      'Responsive layouts for mobile, tablet, and desktop',
      'Contact details and inquiry paths',
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    icon: 'monitor',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'personal-portfolio-websites',
    title: 'Personal Portfolio Websites',
    description:
      'A portfolio for developers, designers, or professionals that presents real work honestly and is easy to update.',
    deliverables: [
      'Project and skills sections driven by configuration',
      'Case-study style detail pages',
      'SEO metadata and a custom 404 page',
    ],
    technologies: ['React', 'TypeScript', 'Vite'],
    icon: 'layers',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'landing-page-development',
    title: 'Landing Page Development',
    description:
      'A focused single page for a product, service, or campaign, with a clear message and a strong call to action.',
    deliverables: [
      'Hero, benefits, and call-to-action sections',
      'Mobile-first layout',
      'Fast, lightweight static build',
    ],
    technologies: ['React', 'Tailwind CSS'],
    icon: 'monitor',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'responsive-website-development',
    title: 'Responsive Website Development',
    description:
      'A website that behaves properly on every screen size, from small phones to large desktops.',
    deliverables: [
      'Fluid layouts and tested breakpoints',
      'Touch-friendly navigation',
      'Overflow and readability checks',
    ],
    technologies: ['HTML5', 'CSS3', 'Tailwind CSS'],
    icon: 'monitor',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'react-application-development',
    title: 'React Application Development',
    description:
      'Interactive web applications built with React and TypeScript, focused on maintainability and a smooth user experience.',
    deliverables: [
      'Component-based application structure',
      'Typed state and data handling',
      'Reusable design system pieces',
    ],
    technologies: ['React', 'TypeScript', 'Vite'],
    icon: 'code',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'frontend-development',
    title: 'Frontend Development',
    description:
      'Implementation of interfaces from a design or rough idea: layout, components, forms, and interactions.',
    deliverables: [
      'Pixel-conscious interface implementation',
      'Accessible forms and navigation',
      'Reusable, documented components',
    ],
    technologies: ['React', 'TypeScript', 'CSS3'],
    icon: 'code',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'backend-api-development',
    title: 'Backend API Development',
    description:
      'Server-side endpoints and data handling for applications that need a backend.',
    deliverables: [
      'REST-style API endpoints',
      'Input validation and error responses',
      'Database read/write operations',
    ],
    technologies: ['Node.js', 'FastAPI', 'MongoDB'],
    icon: 'api',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'full-stack-web-application-development',
    title: 'Full-Stack Web Application Development',
    description:
      'End-to-end application development: interface, server logic, and data storage working together.',
    deliverables: [
      'Front end, API, and database integration',
      'Environment-based configuration',
      'Local setup instructions',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
    icon: 'layers',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'admin-dashboard-development',
    title: 'Admin Dashboard Development',
    description:
      'Goal-focused dashboards for viewing and managing the information that matters to your workflow.',
    deliverables: [
      'Data tables, filters, and detail views',
      'Responsive dashboard layout',
      'Clear empty, loading, and error states',
    ],
    technologies: ['React', 'TypeScript', 'MongoDB'],
    icon: 'dashboard',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'crm-development',
    title: 'CRM Development',
    description:
      'A straightforward system for tracking leads, contacts, and follow-ups without unnecessary complexity.',
    deliverables: [
      'Contact and lead records',
      'Follow-up tracking',
      'Basic reporting views',
    ],
    technologies: ['React', 'Node.js', 'MongoDB'],
    icon: 'users',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'business-management-systems',
    title: 'Business Management Systems',
    description:
      'Practical internal tools for organizing business data, reducing manual work, and supporting everyday operations.',
    deliverables: [
      'Records for the business entities you manage',
      'Role-aware screens if required',
      'Export or reporting basics',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
    icon: 'briefcase',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'inventory-management-systems',
    title: 'Inventory Management Systems',
    description:
      'Track products, stock levels, and movements in one place instead of scattered sheets.',
    deliverables: [
      'Product and stock records',
      'Low-stock visibility',
      'Simple stock movement history',
    ],
    technologies: ['React', 'Node.js', 'MongoDB'],
    icon: 'briefcase',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'data-management-applications',
    title: 'Data Management Applications',
    description:
      'Applications for collecting, organizing, and searching structured information.',
    deliverables: [
      'Validated data entry forms',
      'Search, filter, and detail views',
      'Sensible data model and indexes',
    ],
    technologies: ['React', 'TypeScript', 'MongoDB'],
    icon: 'database',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'database-design-and-integration',
    title: 'Database Design and Integration',
    description:
      'Structuring your data and connecting it to your application cleanly.',
    deliverables: [
      'Collection/document schema design',
      'Index and query recommendations',
      'Application integration code',
    ],
    technologies: ['MongoDB', 'Node.js'],
    icon: 'database',
    availability: 'on-request',
    enabled: false,
  },
  {
    id: 'api-integration',
    title: 'API Integration',
    description:
      'Connecting your website or app to third-party or internal services.',
    deliverables: [
      'Client-side or server-side integration',
      'Error and loading handling',
      'Environment-based credentials',
    ],
    technologies: ['TypeScript', 'Node.js'],
    icon: 'api',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'website-bug-fixing',
    title: 'Website Bug Fixing',
    description:
      'Diagnosing and repairing layout, interaction, or logic problems on an existing site.',
    deliverables: [
      'Reproduction and root-cause notes',
      'The fix, with a regression check',
      'A short summary of what changed',
    ],
    technologies: ['React', 'TypeScript', 'CSS3'],
    icon: 'bug',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'website-performance-optimization',
    title: 'Website Performance Optimization',
    description:
      'Reducing unnecessary weight and improving how quickly a site loads and responds.',
    deliverables: [
      'Asset and bundle review',
      'Image and font optimization',
      'Before/after measurements where possible',
    ],
    technologies: ['Vite', 'TypeScript'],
    icon: 'gauge',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'existing-website-improvements',
    title: 'Existing Website Improvements',
    description:
      'Iterative enhancements to an existing website: new sections, better flows, cleaner styling.',
    deliverables: [
      'A prioritized improvement list',
      'Implementation of agreed changes',
      'Regression checks on the affected pages',
    ],
    technologies: ['React', 'Tailwind CSS'],
    icon: 'wrench',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'website-maintenance',
    title: 'Website Maintenance',
    description:
      'Ongoing fixes, content updates, dependency care, and small enhancements.',
    deliverables: [
      'Scheduled or on-call updates',
      'Dependency and build checks',
      'Content and copy changes',
    ],
    technologies: ['React', 'Vite', 'npm'],
    icon: 'wrench',
    availability: 'on-request',
    enabled: true,
  },
  {
    id: 'technical-consultation',
    title: 'Technical Consultation',
    description:
      'A focused conversation about your idea, stack choice, or existing codebase before you commit to a build.',
    deliverables: [
      'Written summary of recommendations',
      'Scope and risk notes',
      'Suggested next steps',
    ],
    technologies: [],
    icon: 'message',
    availability: 'on-request',
    enabled: true,
  },
];

export const servicesNote =
  'Availability is discussed and confirmed for each service before any work is agreed. Scope, delivery expectations, and pricing are agreed in writing first. You can also hire me on Fiverr: fiverr.com/ayaantabani781';

export const availabilityLabels = {
  available: 'Available',
  'on-request': 'On request',
  'coming-soon': 'Coming soon',
} as const;
