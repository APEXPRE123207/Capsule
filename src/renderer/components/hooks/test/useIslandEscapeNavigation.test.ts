



import { describe, expect, it } from 'vitest';
import { getEscapeNavigationTarget } from '../useIslandEscapeNavigation';

describe('getEscapeNavigationTarget', () => {
  it('returns the previous interactive state for Escape navigation', () => {
    expect(getEscapeNavigationTarget('maxExpand')).toBe('expanded');
    expect(getEscapeNavigationTarget('expanded')).toBe('hover');
    expect(getEscapeNavigationTarget('questionnaire')).toBe('hover');
    expect(getEscapeNavigationTarget('hover')).toBe('idle');
  });

  it('ignores states outside the Escape navigation chain', () => {
    expect(getEscapeNavigationTarget('idle')).toBeNull();
    expect(getEscapeNavigationTarget('notification')).toBeNull();
    expect(getEscapeNavigationTarget('lyrics')).toBeNull();
  });
});