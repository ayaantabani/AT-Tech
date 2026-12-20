import { describe, expect, it } from 'vitest';
import {
  CONTACT_LIMITS,
  contactFields,
  firstErrorField,
  hasContactErrors,
  validateContact,
} from '../src/utils/validation';

const validValues = {
  name: 'Ayaan Tabani',
  email: 'ayaan@example.com',
  subject: 'A new website',
  projectType: 'Website development',
  budget: '',
  message: 'I would like to discuss a new project with you.',
};

describe('validateContact', () => {
  it('accepts a complete, well-formed message', () => {
    expect(validateContact(validValues)).toEqual({});
    expect(hasContactErrors(validateContact(validValues))).toBe(false);
  });

  it('accepts an optional budget when it is a known option', () => {
    expect(validateContact({ ...validValues, budget: 'Medium project' })).toEqual({});
  });

  it('requires every required field', () => {
    const errors = validateContact({
      name: '',
      email: '',
      subject: '',
      projectType: '',
      budget: '',
      message: '',
    });

    expect(errors).toEqual({
      name: 'Please enter your name.',
      email: 'Please enter your email address.',
      subject: 'Please add a subject.',
      projectType: 'Please choose a project or service type.',
      message: 'Please include a message.',
    });
    expect(firstErrorField(errors)).toBe('name');
  });

  it('trims fields before validating them', () => {
    expect(validateContact({ ...validValues, name: '   ' }).name).toBe(
      'Please enter your name.',
    );
    expect(
      validateContact({ ...validValues, message: `   ${validValues.message}   ` }),
    ).toEqual({});
  });

  it('rejects short values', () => {
    const errors = validateContact({
      ...validValues,
      name: 'A',
      subject: 'Hi',
      message: 'Too short',
    });

    expect(errors.name).toBe('Your name needs at least 2 characters.');
    expect(errors.subject).toBe('The subject needs at least 3 characters.');
    expect(errors.message).toBe('Please add a little more detail (at least 20 characters).');
  });

  it.each([
    'not-an-email',
    'missing@domain',
    '@example.com',
    'spaces in@example.com',
    'trailing@example.com.',
  ])('rejects the invalid email %s', (email) => {
    expect(validateContact({ ...validValues, email }).email).toBe(
      'Please enter a valid email address.',
    );
  });

  it.each([
    'person@example.com',
    'first.last+tag@sub.example.co.uk',
    'dev_1@example.io',
  ])('accepts the valid email %s', (email) => {
    expect(validateContact({ ...validValues, email }).email).toBeUndefined();
  });

  it('rejects unknown select values', () => {
    const errors = validateContact({
      ...validValues,
      projectType: 'Made-up service',
      budget: 'Made-up budget',
    });

    expect(errors.projectType).toBe('Please choose a valid option.');
    expect(errors.budget).toBe('Please choose a valid budget option.');
  });

  it('rejects values above the configured limits', () => {
    const errors = validateContact({
      ...validValues,
      name: 'A'.repeat(CONTACT_LIMITS.name + 1),
      email: `${'a'.repeat(CONTACT_LIMITS.email)}@example.com`,
      subject: 'S'.repeat(CONTACT_LIMITS.subject + 1),
      message: 'M'.repeat(CONTACT_LIMITS.message + 1),
    });

    expect(errors.name).toContain('under 80 characters');
    expect(errors.email).toBe('Please enter a valid email address.');
    expect(errors.subject).toContain('under 120 characters');
    expect(errors.message).toContain('under 2000 characters');
  });

  it('reports the first invalid field in visual order', () => {
    const errors = validateContact({
      ...validValues,
      email: 'bad',
      projectType: '',
      subject: '',
    });

    expect(contactFields).toEqual([
      'name',
      'email',
      'subject',
      'projectType',
      'budget',
      'message',
    ]);
    expect(firstErrorField(errors)).toBe('email');
    expect(firstErrorField({ subject: 'Bad', message: 'Bad' })).toBe('subject');
    expect(firstErrorField({})).toBeNull();
  });
});
