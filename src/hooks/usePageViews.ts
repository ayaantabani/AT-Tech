import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/analytics';

/** Records one privacy-conscious page view per route change (public pages only). */
export function usePageViews(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    trackPageView(pathname);
  }, [pathname]);
}
