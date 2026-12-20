



import { describe, expect, it } from 'vitest';
import { createProcessSegments } from '../processIndicatorSegments';

describe('createProcessSegments', () => {
  it('should create stable segment states without previous progress', () => {
    expect(createProcessSegments(4, 1, null)).toEqual([
      { status: 'completed', motion: 'none' },
      { status: 'active', motion: 'none' },
      { status: 'inactive', motion: 'none' },
      { status: 'inactive', motion: 'none' },
    ]);
  });

  it('should mark only newly reached segments as enter motion', () => {
    expect(createProcessSegments(5, 3, { current: 1, total: 5 })).toEqual([
      { status: 'completed', motion: 'none' },
      { status: 'completed', motion: 'none' },
      { status: 'completed', motion: 'enter' },
      { status: 'active', motion: 'enter' },
      { status: 'inactive', motion: 'none' },
    ]);
  });

  it('should mark only removed segments as exit motion', () => {
    expect(createProcessSegments(5, 1, { current: 3, total: 5 })).toEqual([
      { status: 'completed', motion: 'none' },
      { status: 'active', motion: 'none' },
      { status: 'inactive', motion: 'exit' },
      { status: 'inactive', motion: 'exit' },
      { status: 'inactive', motion: 'none' },
    ]);
  });
});