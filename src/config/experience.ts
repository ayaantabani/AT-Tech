import type { ExperienceRecord } from '../types';

/**
 * Professional experience. Add employment, internships, or freelance records
 * here as they are verified. Never add unverified roles.
 *
 * Only independent development is currently confirmed, so that is what the
 * About page shows.
 */
export const experience: ExperienceRecord[] = [
  {
    id: 'independent-development',
    role: 'Independent Projects & Practical Development',
    organization: '',
    type: 'independent',
    period: 'Ongoing',
    description:
      'Building personal and practical software projects while completing my software engineering diploma. This includes this portfolio and other web application work that is not yet public.',
    highlights: [
      'Designing and building responsive web interfaces with React and TypeScript.',
      'Working with Node.js and MongoDB for server-side and data features.',
      'Practicing testing, accessibility, and code review before calling work complete.',
    ],
  },
];

/** True when no employment, internship, or freelance record exists yet. */
export const hasProfessionalExperience = experience.some(
  (record) => record.type !== 'independent',
);
