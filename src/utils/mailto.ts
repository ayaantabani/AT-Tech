import type { ContactValues } from '../types';

export function buildMailtoUrl(email: string, values: ContactValues): string {
  const subject = encodeURIComponent(`[AT Tech] ${values.subject.trim()}`);
  const details = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
  ];
  if (values.projectType.trim()) details.push(`Project type: ${values.projectType.trim()}`);
  if (values.budget.trim()) details.push(`Budget: ${values.budget.trim()}`);

  const body = encodeURIComponent(`${details.join('\n')}\n\n${values.message.trim()}`);

  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export function isPlaceholderEmail(email: string): boolean {
  return /@(?:[^.\s]+\.)*example$/i.test(email) || /@example\.(?:com|org|net)$/i.test(email);
}
