import { describe, expect, it } from 'vitest';
import { isAnalyticsConfigured, isTrackablePath } from '../src/lib/analytics';

describe('analytics path filtering', () => {
  it('tracks known public pages and real project pages', () => {
    expect(isTrackablePath('/')).toBe(true);
    expect(isTrackablePath('/projects')).toBe(true);
    expect(isTrackablePath('/projects/at-tech-portfolio')).toBe(true);
    expect(isTrackablePath('/projects/plantpal/')).toBe(true);
  });

  it('never tracks admin, 404, or test paths', () => {
    expect(isTrackablePath('/admin')).toBe(false);
    expect(isTrackablePath('/admin/messages')).toBe(false);
    expect(isTrackablePath('/projects/admin')).toBe(false);
    expect(isTrackablePath('/projects/this-page-does-not-exist')).toBe(false);
    expect(isTrackablePath('/this-page-does-not-exist')).toBe(false);
  });

  it('is configured with an empty API base (same-origin /api/track/*)', () => {
    // Regression: empty VITE_API_BASE_URL used to disable all tracking,
    // freezing admin visits/downloads in production.
    expect(isAnalyticsConfigured()).toBe(true);
  });
});
