

import type { ProcessSegment, RenderedProgress, SegmentMotion, SegmentStatus } from '../types';

function getSegmentStatus(index: number, current: number): SegmentStatus {
  if (index < current) return 'completed';
  if (index === current) return 'active';
  return 'inactive';
}

function getSegmentMotion(index: number, current: number, previous: RenderedProgress | null): SegmentMotion {
  if (previous === null) return 'none';
  if (current > previous.current && index > previous.current && index <= current) return 'enter';
  if (current < previous.current && index > current && index <= previous.current) return 'exit';
  return 'none';
}

export function createProcessSegments(total: number, current: number, previous: RenderedProgress | null): ProcessSegment[] {
  return Array.from({ length: total }, (_, index) => ({
    status: getSegmentStatus(index, current),
    motion: getSegmentMotion(index, current, previous),
  }));
}