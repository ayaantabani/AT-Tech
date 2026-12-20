import type { ProcessStep } from '../types';

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'Requirement Discussion',
    description:
      'We start with your goals, constraints, and must-have functionality. I ask questions before suggesting solutions.',
  },
  {
    number: '02',
    title: 'Planning',
    description:
      'Features and the technical approach are decided together, so the build has a clear scope and a shared point of reference.',
  },
  {
    number: '03',
    title: 'Design',
    description:
      'The structure, user flow, and interface direction are prepared before implementation begins.',
  },
  {
    number: '04',
    title: 'Development',
    description:
      'The work is implemented in focused increments, with progress you can review and feedback that can shape the next step.',
  },
  {
    number: '05',
    title: 'Testing',
    description:
      'Core flows are tested across screen sizes, and issues are resolved before the work is handed over.',
  },
  {
    number: '06',
    title: 'Delivery',
    description:
      'You receive the finished work with handover notes, plus an agreed path for fixes and future improvements.',
  },
];
