import { describe, expect, it } from 'vitest';
import { buildMailtoUrl, isPlaceholderEmail } from '../src/utils/mailto';

const values = {
  name: '  Ayaan Tabani ',
  email: ' ayaan@example.com ',
  subject: '  Website project ',
  projectType: 'Web application',
  budget: 'Medium project',
  message: ' Hello,\nI have a project in mind. ',
};

describe('buildMailtoUrl', () => {
  it('builds an encoded mailto link with subject and body', () => {
    const url = buildMailtoUrl('hello@example.com', values);

    expect(url.startsWith('mailto:hello@example.com?')).toBe(true);
    const params = new URL(url).searchParams;
    expect(params.get('subject')).toBe('[AT Tech] Website project');
    expect(params.get('body')).toBe(
      'Name: Ayaan Tabani\nEmail: ayaan@example.com\nProject type: Web application\nBudget: Medium project\n\nHello,\nI have a project in mind.',
    );
  });

  it('omits empty optional fields', () => {
    const url = buildMailtoUrl('hello@example.com', {
      ...values,
      projectType: '',
      budget: '',
    });

    const body = new URL(url).searchParams.get('body') ?? '';
    expect(body).not.toContain('Project type:');
    expect(body).not.toContain('Budget:');
  });

  it('encodes characters that would break the link', () => {
    const url = buildMailtoUrl('hello@example.com', {
      ...values,
      subject: 'Question & answer',
      message: 'Is this 100% safe? #yes',
    });

    expect(url).not.toContain('+');
    expect(url).not.toContain('#yes');
    expect(url).toContain('%26');
    expect(url).toContain('%23yes');
    expect(url).toContain('%25');
  });
});

describe('isPlaceholderEmail', () => {
  it.each([
    'hello@attech.example',
    'test@example.com',
    'test@example.org',
    'dev@sub.example',
  ])('flags %s as a placeholder', (email) => {
    expect(isPlaceholderEmail(email)).toBe(true);
  });

  it.each(['hello@attech.dev', 'person@example.co.uk', 'real@company.com'])(
    'accepts %s as a real address',
    (email) => {
      expect(isPlaceholderEmail(email)).toBe(false);
    },
  );
});
