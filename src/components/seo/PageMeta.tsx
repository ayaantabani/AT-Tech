import { useEffect } from 'react';
import { site } from '../../config/site';

interface PageMetaProps {
  title: string;
  description?: string;
  /** Route path used for the canonical URL when `site.url` is configured. */
  path?: string;
  /** Hides the page from search engines (e.g. the 404 page). */
  noindex?: boolean;
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Applies page-specific SEO metadata for client-side routes.
 * The static index.html keeps sensible defaults for the first paint.
 */
export function PageMeta({ title, description = site.description, path, noindex = false }: PageMetaProps) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');

    const baseUrl: string = site.url;
    const canonicalHref = baseUrl && path ? `${baseUrl.replace(/\/$/, '')}${path}` : '';
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalHref) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalHref;
    } else if (canonical) {
      canonical.remove();
    }
  }, [title, description, path, noindex]);

  return null;
}
