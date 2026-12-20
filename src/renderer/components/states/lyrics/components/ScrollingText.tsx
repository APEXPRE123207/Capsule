

import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

interface ScrollingTextProps {
  children: ReactNode;
  className: string;
  scrollProgress?: number;
}

export function ScrollingText({ children, className, scrollProgress }: ScrollingTextProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const [overflowDistance, setOverflowDistance] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return undefined;

    const updateOverflow = (): void => {
      setOverflowDistance(Math.max(0, content.scrollWidth - container.clientWidth));
    };
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(container);
    observer.observe(content);
    updateOverflow();

    return () => observer.disconnect();
  }, []);

  const normalizedProgress = scrollProgress === undefined
    ? undefined
    : Math.min(1, Math.max(0, scrollProgress));
  const style = overflowDistance > 0
    ? {
      '--scroll-text-distance': `${overflowDistance}px`,
      '--scroll-text-duration': `${Math.max(6, overflowDistance / 18 + 4)}s`,
      '--scroll-text-offset': `${overflowDistance * (normalizedProgress ?? 0)}px`,
    } as CSSProperties
    : undefined;
  const progressClass = normalizedProgress === undefined ? '' : ' is-progress-driven';

  return (
    <div
      ref={containerRef}
      className={`${className} scroll-text${overflowDistance > 0 ? ` is-overflowing${progressClass}` : ''}`}
    >
      <span ref={contentRef} className="scroll-text-content" style={style}>
        {children}
      </span>
    </div>
  );
}
