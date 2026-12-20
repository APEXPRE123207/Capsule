



import { describe, expect, it } from 'vitest';
import { getIslandMorphDuration } from '../islandTransition';

describe('getIslandMorphDuration', () => {
  it('provides a protection duration for shape-mode changes', () => {
    expect(getIslandMorphDuration('slow')).toBe(1100);
    expect(getIslandMorphDuration('medium')).toBe(700);
    expect(getIslandMorphDuration('fast')).toBe(360);
  });

  it('uses the base CSS duration when spring animation is disabled', () => {
    expect(getIslandMorphDuration('slow', false)).toBe(660);
    expect(getIslandMorphDuration('medium', false)).toBe(420);
    expect(getIslandMorphDuration('fast', false)).toBe(220);
    expect(getIslandMorphDuration('unknown', false)).toBe(420);
    expect(getIslandMorphDuration('unknown')).toBe(700);
  });

});
