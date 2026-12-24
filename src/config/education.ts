import type { EducationRecord } from '../types';

/**
 * Education timeline, in chronological order (the About page renders the
 * array as-is). Add records here; keep institution/period empty when the
 * detail is unknown - the UI simply omits it instead of guessing. Never add
 * grades, marks, or certificates that have not been verified.
 */
export const education: EducationRecord[] = [
  {
    id: 'matriculation',
    program: 'Matriculation',
    field: 'Computer Science',
    institution: '',
    status: 'completed',
    period: '',
    details: 'Completed with a Computer Science focus.',
  },
  {
    id: 'intermediate',
    program: 'Intermediate',
    field: 'Computer Science',
    institution: '',
    status: 'completed',
    period: '',
    details: 'Completed with a Computer Science focus.',
  },
  {
    id: 'aptech-adse',
    program: 'ADSE - Advanced Diploma in Software Engineering',
    institution: 'Aptech',
    status: 'in-progress',
    period: '',
    details:
      'Currently in Semester 6 at Aptech, Karachi.',
  },
  {
    id: 'bachelors-degree',
    program: 'BS Software Engineering',
    field: 'Software Engineering',
    institution: '',
    status: 'planned',
    period: '',
    details: 'Planned after completing Aptech ADSE.',
  },
];
