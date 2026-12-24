import type { ComponentType, SVGProps } from 'react';
import { Briefcase, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { site } from '../config/site';
import { getWhatsAppUrl, location, socials, whatsapp } from '../config/social-links';
import { services } from '../config/services';
import { ContactForm } from '../components/contact/ContactForm';
import { GitHubIcon, LinkedInIcon } from '../components/ui/BrandIcons';
import { PageHero } from '../components/ui/PageHero';
import { PageMeta } from '../components/seo/PageMeta';
import { cn } from '../utils/cn';

type ChannelIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface Channel {
  id: string;
  label: string;
  value: string;
  href: string;
  Icon: ChannelIcon;
  external?: boolean;
  /** Plain-text channel (e.g. mobile): no link, no "Soon" badge. */
  plain?: boolean;
}

function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

function ChannelCard({ channel }: { channel: Channel }) {
  const { Icon } = channel;
  const isAvailable = channel.href.length > 0;

  const inner = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-canvas text-muted transition-colors group-hover:border-accent/30 group-hover:text-accent">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {channel.label}
        </span>
        <span
          className={cn(
            'mt-1 block break-words text-sm',
            isAvailable ? 'font-medium text-content' : 'text-muted',
          )}
        >
          {channel.value}
        </span>
      </span>
      {isAvailable ? (
        <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.1em] text-accent/80">
          Open
        </span>
      ) : channel.plain ? null : (
        <span className="ml-auto rounded-full border border-line px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
          Soon
        </span>
      )}
    </>
  );

  return (
    <li>
      {isAvailable ? (
        <a
          href={channel.href}
          target={channel.external ? '_blank' : undefined}
          rel={channel.external ? 'noopener noreferrer' : undefined}
          className="group flex items-center gap-4 rounded-card border border-line bg-panel p-4 transition-colors hover:border-accent/35"
        >
          {inner}
        </a>
      ) : (
        <div
          className={cn(
            'group flex items-center gap-4 rounded-card p-4',
            channel.plain
              ? 'border border-line bg-panel'
              : 'border border-dashed border-line bg-panel/50',
          )}
        >
          {inner}
        </div>
      )}
    </li>
  );
}

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('service') ?? '';
  const subjectParam = searchParams.get('subject') ?? '';
  const service = services.find((item) => item.id === serviceId && item.enabled);
  const subject = service ? `Project inquiry - ${service.title}` : subjectParam;
  const serviceProjectTypes: Record<string, string> = {
    'business-website-development': 'Website development',
    'personal-portfolio-websites': 'Portfolio website',
    'landing-page-development': 'Landing page',
    'responsive-website-development': 'Website development',
    'react-application-development': 'React / frontend development',
    'frontend-development': 'React / frontend development',
    'api-integration': 'React / frontend development',
    'website-bug-fixing': 'Bug fixing / improvements',
    'website-performance-optimization': 'Bug fixing / improvements',
    'existing-website-improvements': 'Bug fixing / improvements',
    'website-maintenance': 'Website maintenance',
    'technical-consultation': 'Technical consultation',
  };
  const projectType = service ? serviceProjectTypes[service.id] : undefined;
  const inquiryKey = `${serviceId}|${subjectParam}`;

  const github = socials.find((social) => social.id === 'github');
  const fiverr = socials.find((social) => social.id === 'fiverr');
  const linkedin = socials.find((social) => social.id === 'linkedin');
  const whatsappUrl = getWhatsAppUrl();

  const channels: Channel[] = [
    {
      id: 'email',
      label: 'Email',
      value: site.contact.email,
      href: `mailto:${site.contact.email}`,
      Icon: Mail,
    },
    {
      id: 'mobile',
      label: 'Mobile',
      value: site.contact.mobile,
      href: 'tel:+923282847956',
      Icon: Phone,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: '+92 328 2847956',
      href: whatsappUrl,
      Icon: MessageCircle,
      external: true,
    },
    ...(linkedin?.url
      ? [
          {
            id: 'linkedin',
            label: 'LinkedIn',
            value: shortUrl(linkedin.url),
            href: linkedin.url,
            Icon: LinkedInIcon,
            external: true,
          },
        ]
      : []),
    ...(fiverr?.url
      ? [
          {
            id: 'fiverr',
            label: 'Fiverr',
            value: shortUrl(fiverr.url),
            href: fiverr.url,
            Icon: Briefcase,
            external: true,
          },
        ]
      : []),
    {
      id: 'github',
      label: 'GitHub',
      value: shortUrl(github?.url ?? ''),
      href: github?.url ?? '',
      Icon: GitHubIcon,
      external: true,
    },
  ];

  if (location.label) {
    channels.push({
      id: 'location',
      label: 'Location',
      value: location.label,
      href: '',
      Icon: MapPin,
    });
  }

  return (
    <>
      <PageMeta
        title="Contact | AT Tech"
        description="Contact Ayaan Tabani at AT Tech by email, WhatsApp, Fiverr, or GitHub - or send a project inquiry through the contact form."
        path="/contact"
      />

      <PageHero
        index="05"
        eyebrow="Contact"
        title={site.contact.heading}
        description={site.contact.description}
        meta={[
          { label: 'Availability', value: site.availability },
          { label: 'Email', value: site.contact.email },
          { label: 'Mobile', value: site.contact.mobile },
        ]}
      />

      <section className="section-pad border-b border-line/70">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-[-0.025em]">
              Direct channels
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
              Reach me on any of these channels - email and WhatsApp are the fastest. I am
              based in Karachi, Pakistan (PKT).
            </p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {channels.map((channel) => (
                <ChannelCard key={channel.id} channel={channel} />
              ))}
            </ul>

            <div className="mt-6 rounded-card border border-line bg-panel/60 p-5">
              <p className="flex items-center gap-2 text-[13px] font-medium text-content">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {site.availability}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {site.contact.freelanceNote}
              </p>
            </div>
          </div>

          <div className="rounded-card border border-line bg-panel p-6 shadow-soft sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-medium tracking-[-0.025em]">
                Send a message
              </h2>
              <p className="mt-1.5 text-xs text-muted">
                Fields marked <span className="text-accent">*</span> are required.
              </p>
            </div>
            <ContactForm
              key={inquiryKey}
              inquiry={subject ? { subject, key: inquiryKey, projectType } : null}
            />
          </div>
        </div>
      </section>
    </>
  );
}
