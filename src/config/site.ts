import type { NavItem } from '../types';
import { isPlaceholderEmail } from '../utils/mailto';

/**
 * Identity, hero copy, and shared contact copy live here.
 */
const contactEmail = 'ayaantabani606@gmail.com';

export const site = {
  brand: 'AT Tech',
  owner: 'Ayaan Tabani',
  role: 'Software Developer',
  initials: 'AT',
  title: 'Ayaan Tabani | Software Developer - AT Tech',
  description:
    'Ayaan Tabani is a Software Developer in Karachi, Pakistan, building web, mobile, and data projects with React, TypeScript, ASP.NET Core, Flutter, PHP, and Python under his personal brand AT Tech.',
  url: 'https://at-tech-portfolio.vercel.app/',
  availability: 'Open to freelance inquiries',
  hero: {
    eyebrow: 'Ayaan Tabani / AT Tech',
    heading: 'Building Digital Experiences That Matter.',
    intro:
      "I'm Ayaan Tabani, a Software Developer and Aptech ADSE Semester 6 student building web, mobile, and data projects under my personal brand, AT Tech.",
    support:
      'Clear interfaces, dependable code, and software designed around real needs.',
  },
  contact: {
    heading: "Let's build something useful.",
    description:
      "Have a project, a role, or an idea worth discussing? Share a little context and I'll get back to you.",
    email: contactEmail,
    emailIsPlaceholder: isPlaceholderEmail(contactEmail),
    mobile: '+92 328 2847956',
    freelanceNote:
      'Freelance and collaboration inquiries are welcome. Scope is agreed before any work begins.',
  },
  profile: {
    name: 'Ayaan Tabani',
    image: 'https://avatars.githubusercontent.com/u/232192913?v=4',
    alt: 'Ayaan Tabani, Software Developer',
    isPlaceholder: false,
  },
} as const;

export const navigation: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Skills', path: '/skills' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Contact', path: '/contact' },
];

/** Footer navigation repeats the main pages without the Home duplicate. */
export const footerNavigation: NavItem[] = navigation;

/** Helper for page titles: `pageTitle('About')` -> 'About | Ayaan Tabani'. */
export function pageTitle(label?: string): string {
  return label ? `${label} | ${site.owner}` : site.title;
}
