

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { UseMarqueeOverflowReturn } from '../types/songTypes';

export function useMarqueeOverflow(content: ReactNode): UseMarqueeOverflowReturn {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(0);

  const measure = useCallback(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) { setOverflow(0); return; }
    const diff = inner.scrollWidth - outer.clientWidth;
    setOverflow(diff > 1 ? diff : 0);
  }, []);

  useEffect(() => {
    measure();
  }, [content, measure]);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    const ro = new ResizeObserver(measure);
    ro.observe(outer);
    return () => ro.disconnect();
  }, [measure]);

  return { outerRef, innerRef, overflow };
}
