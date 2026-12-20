import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from '../src/components/contact/ContactForm';

const validMessage = 'I would like to discuss a new website project with you.';

function fields() {
  return {
    name: screen.getByRole('textbox', { name: /full name/i }),
    email: screen.getByRole('textbox', { name: /^email/i }),
    subject: screen.getByRole('textbox', { name: /^subject/i }),
    projectType: screen.getByRole('combobox', { name: /project or service type/i }),
    budget: screen.getByRole('combobox', { name: /budget range/i }),
    message: screen.getByRole('textbox', { name: /^message/i }),
  };
}

async function fillValidForm() {
  const user = userEvent.setup();
  const { name, email, subject, projectType, message } = fields();

  await user.type(name, 'Ayaan Tabani');
  await user.type(email, 'ayaan@example.com');
  await user.type(subject, 'Website project');
  await user.selectOptions(projectType, 'Website development');
  await user.type(message, validMessage);

  return user;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ContactForm validation', () => {
  it('shows accessible errors and focuses the first invalid field', async () => {
    const user = userEvent.setup();
    render(<ContactForm endpoint="" onMailtoOpen={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please choose a project or service type.')).toBeInTheDocument();
    expect(screen.getByText('Please include a message.')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please check the highlighted fields and try again.',
    );

    const nameInput = fields().name;
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAccessibleDescription('Please enter your name.');
    expect(document.getElementById('contact-name')).toHaveFocus();
  });

  it('clears a field error when the visitor corrects it', async () => {
    const user = userEvent.setup();
    render(<ContactForm endpoint="" onMailtoOpen={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();

    await user.type(fields().name, 'Ayaan');

    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
    expect(fields().name).not.toHaveAttribute('aria-invalid');
  });

  it('prefills the subject for an inquiry and starts clean when remounted', () => {
    const { rerender } = render(
      <ContactForm
        key="one"
        inquiry={{ subject: 'Project inquiry - React Application Development', key: 'one' }}
        endpoint=""
      />,
    );

    expect(fields().subject).toHaveValue('Project inquiry - React Application Development');

    rerender(
      <ContactForm
        key="two"
        inquiry={{ subject: 'Project inquiry - Website Maintenance', key: 'two' }}
        endpoint=""
      />,
    );
    expect(fields().subject).toHaveValue('Project inquiry - Website Maintenance');
  });
});

describe('ContactForm without a backend', () => {
  it('opens a pre-filled mailto draft and explains that the site sent nothing', async () => {
    const onMailtoOpen = vi.fn();
    render(
      <ContactForm
        endpoint=""
        email="hello@attech.dev"
        onMailtoOpen={onMailtoOpen}
        minSubmitDelayMs={0}
      />,
    );

    expect(screen.getByText(/no email backend is configured/i)).toBeInTheDocument();

    const user = await fillValidForm();
    await user.selectOptions(fields().budget, 'Medium project');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(onMailtoOpen).toHaveBeenCalledTimes(1);
    const url = onMailtoOpen.mock.calls[0]?.[0] as string;
    expect(url).toContain('mailto:hello@attech.dev');
    expect(url).toContain('Website%20project');
    expect(url).toContain('Ayaan%20Tabani');
    expect(url).toContain('Project%20type');
    expect(url).toContain('Budget');

    expect(screen.getByText('Email draft opened')).toBeInTheDocument();
    expect(
      screen.getByText(/this website did not send your message/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open the email draft again/i })).toHaveAttribute(
      'href',
      url,
    );
  });

  it('refuses to open a draft to a placeholder address', async () => {
    const onMailtoOpen = vi.fn();
    render(
      <ContactForm
        endpoint=""
        email="hello@attech.example"
        onMailtoOpen={onMailtoOpen}
        minSubmitDelayMs={0}
      />,
    );

    expect(
      screen.getByText(/contact email is still a placeholder/i),
    ).toBeInTheDocument();

    const user = await fillValidForm();
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(onMailtoOpen).not.toHaveBeenCalled();
    expect(screen.getByText('Message not sent')).toBeInTheDocument();
    expect(screen.getByText(/messaging is not set up yet/i)).toBeInTheDocument();
  });
});

describe('ContactForm with a configured endpoint', () => {
  it('posts the message and shows a success state', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, data: { received: true, delivery: 'sent' } }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const onMailtoOpen = vi.fn();
    render(
      <ContactForm
        endpoint="https://forms.example.com/contact"
        onMailtoOpen={onMailtoOpen}
        minSubmitDelayMs={0}
      />,
    );

    expect(
      screen.getByText(/sends your message through a configured form service/i),
    ).toBeInTheDocument();

    const user = await fillValidForm();
    await user.selectOptions(fields().budget, 'Small project');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Message sent')).toBeInTheDocument();
    expect(
      screen.getByText('Your message has been sent successfully. Thanks for reaching out.'),
    ).toBeInTheDocument();
    expect(onMailtoOpen).not.toHaveBeenCalled();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://forms.example.com/contact');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toMatchObject({
      name: 'Ayaan Tabani',
      email: 'ayaan@example.com',
      subject: 'Website project',
      projectType: 'Website development',
      budget: 'Small project',
      message: validMessage,
      source: 'AT Tech portfolio',
    });

    expect(fields().name).toHaveValue('');
    expect(fields().message).toHaveValue('');
  });

  it('distinguishes a stored message from an email success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 202,
        json: async () => ({ ok: true, data: { received: true, delivery: 'stored' } }),
      }),
    );
    render(
      <ContactForm endpoint="https://forms.example.com/contact" minSubmitDelayMs={0} />,
    );

    const user = await fillValidForm();
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Message saved')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Your message was received and saved. Email delivery is currently unavailable, but your message is safely stored in our dashboard.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/sent successfully/i)).not.toBeInTheDocument();
    expect(fields().name).toHaveValue('');
  });

  it('treats a duplicate submission as stored', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, data: { received: true, duplicate: true } }),
      }),
    );
    render(
      <ContactForm endpoint="https://forms.example.com/contact" minSubmitDelayMs={0} />,
    );

    const user = await fillValidForm();
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Message saved')).toBeInTheDocument();
    expect(screen.getByText(/safely stored in our dashboard/i)).toBeInTheDocument();
  });

  it('does not claim success when the API payload is invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error('invalid JSON');
        },
      }),
    );
    render(
      <ContactForm endpoint="https://forms.example.com/contact" minSubmitDelayMs={0} />,
    );

    const user = await fillValidForm();
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Message saved')).toBeInTheDocument();
    expect(screen.getByText(/delivery status could not be confirmed/i)).toBeInTheDocument();
    expect(screen.queryByText(/sent successfully/i)).not.toBeInTheDocument();
  });

  it('shows a recoverable error and a direct email fallback when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    render(
      <ContactForm
        endpoint="https://forms.example.com/contact"
        email="hello@attech.dev"
        minSubmitDelayMs={0}
      />,
    );

    const user = await fillValidForm();
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Message not sent')).toBeInTheDocument();
    expect(screen.getByText(/couldn't be sent right now/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /email directly instead/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:hello@attech.dev'),
    );
    expect(fields().name).toHaveValue('Ayaan Tabani');
  });

  it('quietly ignores a submission when the honeypot is filled', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(
      <ContactForm endpoint="https://forms.example.com/contact" minSubmitDelayMs={0} />,
    );

    const honeypot = container.querySelector<HTMLInputElement>('#contact-company');
    expect(honeypot).not.toBeNull();

    const user = userEvent.setup();
    await user.type(honeypot as HTMLInputElement, 'spam-bot');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText('Message sent')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
