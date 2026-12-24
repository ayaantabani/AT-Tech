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
    organization: 'AT Tech (personal projects)',
    type: 'independent',
    period: 'Ongoing',
    description:
      'I am not currently employed. While completing my ADSE diploma at Aptech (Semester 6), I build personal projects under my own brand, AT Tech - including this portfolio.',
    highlights: [
      'Designing and building responsive web interfaces with React and TypeScript.',
      'Working across ASP.NET Core, PHP/MySQL, Flutter, and Python project stacks.',
      'Maintaining project repositories with honest role and original-credit notes.',
      'Practicing testing, accessibility, and code review before calling work complete.',
    ],
  },
];

/** True when no employment, internship, or freelance record exists yet. */
export const hasProfessionalExperience = experience.some(
  (record) => record.type !== 'independent',
);
