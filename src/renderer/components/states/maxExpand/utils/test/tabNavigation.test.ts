



import { describe, expect, it } from 'vitest';
import type { NavDotId } from '../../config/shellConstants';
import { getAdjacentNavDotId } from '../tabNavigation';

const NAV_DOTS: NavDotId[] = ['expanded', 'todo', 'album', 'settings'];

describe('getAdjacentNavDotId', () => {
  it('returns the next nav dot when direction is forward', () => {
    expect(getAdjacentNavDotId(NAV_DOTS, 'todo', 1)).toBe('album');
  });

  it('returns the previous nav dot when direction is backward', () => {
    expect(getAdjacentNavDotId(NAV_DOTS, 'todo', -1)).toBe('expanded');
  });

  it('wraps around at both ends', () => {
    expect(getAdjacentNavDotId(NAV_DOTS, 'settings', 1)).toBe('expanded');
    expect(getAdjacentNavDotId(NAV_DOTS, 'expanded', -1)).toBe('settings');
  });

  it('falls back to the edge item when current nav dot is missing', () => {
    expect(getAdjacentNavDotId(NAV_DOTS, 'aiChat', 1)).toBe('expanded');
    expect(getAdjacentNavDotId(NAV_DOTS, 'aiChat', -1)).toBe('settings');
  });

  it('returns null when no nav dots exist', () => {
    expect(getAdjacentNavDotId([], 'todo', 1)).toBeNull();
  });
});