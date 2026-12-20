




export interface ProcessIndicatorProps {

  total: number;

  current: number;
}

export type SegmentStatus = 'completed' | 'active' | 'inactive';

export type SegmentMotion = 'none' | 'enter' | 'exit';

export interface ProcessSegment {
  status: SegmentStatus;
  motion: SegmentMotion;
}

export interface RenderedProgress {
  current: number;
  total: number;
}
