import profileImage from '../assets/profile-placeholder.svg';
import type { NavItem } from '../types';
import { isPlaceholderEmail } from '../utils/mailto';

/**
 * Identity, hero copy, and shared contact copy live here.
 * Replace the marked placeholders before publishing the site.
 */
const contactEmail = 'ayaantabani606@gmail.com';

export const site = {
  brand: 'AT Tech',
  owner: 'Ayaan Tabani',
  role: 'Software Developer',
  initials: 'AT',
  title: 'AT Tech - Ayaan Tabani | Software Developer',
  description:
    'AT Tech is the professional portfolio of Ayaan Tabani, a Software Developer building modern web applications and practical software solutions with React, TypeScript, Node.js, and MongoDB.',
  url: 'https://ayaantabani.github.io/AT-Tech/',
  availability: 'Open to freelance inquiries',
  hero: {
    eyebrow: 'AT Tech / Software Development',
    heading: 'Building Digital Experiences That Matter.',
    intro:
      "I'm Ayaan Tabani, a Software Developer focused on building modern web applications and practical software solutions.",
    support:
      'Clear interfaces, dependable code, and software designed around real needs.',
  },
  contact: {
    heading: "Let's build something useful.",
    description:
      "Have a project, a role, or an idea worth discussing? Share a little context and I'll get back to you.",
    email: contactEmail,
    emailIsPlaceholder: isPlaceholderEmail(contactEmail),
    /** Displayed as plain text only - never as a call or chat link. */
    mobile: '03282847956',
    freelanceNote:
      'Freelance and collaboration inquiries are welcome. Scope is agreed before any work begins.',
  },
  profile: {
    name: 'Ayaan Tabani',
    image: profileImage,
    alt: 'AT Tech profile image placeholder for Ayaan Tabani',
    isPlaceholder: true,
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

/** Helper for page titles: `pageTitle('About')` -> 'About | AT Tech'. */
export function pageTitle(label?: string): string {
  return label ? `${label} | ${site.brand}` : site.title;
}
