import type { EducationRecord } from '../types';

/**
 * Education timeline, in chronological order (the About page renders the
 * array as-is). Add records here; keep institution/period empty when the
 * detail has not been provided - the UI shows an honest "Not provided yet"
 * label instead of a guess. Never add grades, marks, or certificates that
 * have not been verified.
 */
export const education: EducationRecord[] = [
  {
    id: 'matriculation',
    program: 'Matriculation',
    field: 'Computer Science',
    institution: '',
    status: 'completed',
    period: '',
    details: 'Completed. Institution, dates, and result have not been provided yet.',
  },
  {
    id: 'intermediate',
    program: 'Intermediate',
    field: 'Computer Science',
    institution: '',
    status: 'completed',
    period: '',
    details: 'Completed. Institution, dates, and result have not been provided yet.',
  },
  {
    id: 'aptech-adse',
    program: 'ADSE - Advanced Diploma in Software Engineering',
    institution: 'Aptech',
    status: 'in-progress',
    period: '',
    details:
      'Currently in progress. All semesters are completed except the final semester.',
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
