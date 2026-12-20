/**
 * Contact form options. Adjust both lists to match the services you offer
 * and the budget ranges you are comfortable discussing.
 */
export const projectTypes = [
  'General inquiry',
  'Website development',
  'Web application',
  'Admin dashboard / CRM',
  'Business management system',
  'Bug fixing / improvements',
  'Website maintenance',
  'Technical consultation',
  'Something else',
] as const;

export const budgetOptions = [
  'Not decided yet',
  'Small project',
  'Medium project',
  'Large project',
  'Long-term collaboration',
] as const;

export type ProjectType = (typeof projectTypes)[number];
export type BudgetOption = (typeof budgetOptions)[number];
