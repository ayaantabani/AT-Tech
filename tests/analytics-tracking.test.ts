import { describe, expect, it } from 'vitest';
import { isTrackablePath } from '../src/lib/analytics';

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
});
