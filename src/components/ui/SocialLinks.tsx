import type { ComponentType, SVGProps } from 'react';
import { ArrowUpRight, Briefcase } from 'lucide-react';
import { socials } from '../../config/social-links';
import type { SocialLinkId } from '../../types';
import { cn } from '../../utils/cn';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

const socialIcons: Record<SocialLinkId, ComponentType<SVGProps<SVGSVGElement>>> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  fiverr: Briefcase,
};

interface SocialLinksProps {
  className?: string;
}

/**
 * Only configured profiles are rendered. Unavailable networks (currently
 * LinkedIn) stay hidden instead of showing a placeholder control.
 */
export function SocialLinks({ className }: SocialLinksProps) {
  const available = socials.filter((social) => social.url.length > 0);
  if (available.length === 0) return null;

  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {available.map((social) => {
        const Icon = socialIcons[social.id] ?? GitHubIcon;
        return (
          <li key={social.id}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.label} profile (opens in a new tab)`}
              className="social-control"
              data-available="true"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{social.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
