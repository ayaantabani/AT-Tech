import { budgetOptions, projectTypes } from '../config/contact';
import type { ContactErrors, ContactValues } from '../types';

export const CONTACT_LIMITS = {
  name: 80,
  email: 254,
  subject: 120,
  projectType: 80,
  budget: 80,
  message: 2000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

/**
 * Shared validation for the client-side contact form. The optional server
 * endpoint repeats these checks - never trust the browser alone.
 */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const projectType = values.projectType.trim();
  const budget = values.budget.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Your name needs at least 2 characters.';
  } else if (name.length > CONTACT_LIMITS.name) {
    errors.name = `Please keep your name under ${CONTACT_LIMITS.name} characters.`;
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Please add a subject.';
  } else if (subject.length < 3) {
    errors.subject = 'The subject needs at least 3 characters.';
  } else if (subject.length > CONTACT_LIMITS.subject) {
    errors.subject = `Please keep the subject under ${CONTACT_LIMITS.subject} characters.`;
  }

  if (!projectType) {
    errors.projectType = 'Please choose a project or service type.';
  } else if (!(projectTypes as readonly string[]).includes(projectType)) {
    errors.projectType = 'Please choose a valid option.';
  }

  if (budget && !(budgetOptions as readonly string[]).includes(budget)) {
    errors.budget = 'Please choose a valid budget option.';
  }

  if (!message) {
    errors.message = 'Please include a message.';
  } else if (message.length < 20) {
    errors.message = 'Please add a little more detail (at least 20 characters).';
  } else if (message.length > CONTACT_LIMITS.message) {
    errors.message = `Please keep your message under ${CONTACT_LIMITS.message} characters.`;
  }

  return errors;
}

export function hasContactErrors(errors: ContactErrors): boolean {
  return Object.keys(errors).length > 0;
}

export const contactFields = [
  'name',
  'email',
  'subject',
  'projectType',
  'budget',
  'message',
] as const;

export function firstErrorField(errors: ContactErrors): (typeof contactFields)[number] | null {
  return contactFields.find((field) => Boolean(errors[field])) ?? null;
}
