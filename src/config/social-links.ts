import type { SocialLink } from '../types';

/**
 * External profile links. Empty strings render as clearly marked
 * non-interactive "Soon" controls instead of fake links.
 */
export const socials: SocialLink[] = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/ayaantabani' },
  { id: 'fiverr', label: 'Fiverr', url: 'https://www.fiverr.com/ayaantabani781' },
  { id: 'linkedin', label: 'LinkedIn', url: '' }, // PENDING - hidden until the real profile URL is provided
];

export const whatsapp = {
  /** International format, digits only, e.g. '923001234567'. Empty until provided. */
  number: '923282847956',
  /** Optional explicit chat URL. When empty and a number exists, wa.me is used. */
  chatUrl: '',
  message: 'Hi Ayaan, I found your portfolio and would like to discuss a project.',
};

export const location = {
  /** Optional. Leave empty to hide the location card. */
  label: 'Karachi, Pakistan (PKT)',
};

function toDigits(value: string): string {
  return value.replace(/[^\d]/g, '');
}

/** Returns the WhatsApp conversation URL, or '' when no number is configured. */
export function getWhatsAppUrl(): string {
  if (whatsapp.chatUrl) return whatsapp.chatUrl;
  const digits = toDigits(whatsapp.number);
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(whatsapp.message)}`;
}
