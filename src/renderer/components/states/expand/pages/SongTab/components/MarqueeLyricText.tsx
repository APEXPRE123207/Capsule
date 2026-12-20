

import { useMarqueeOverflow } from '../hooks/useMarqueeOverflow';
import type { CSSProperties, ReactElement } from 'react';
import type { MarqueeLyricTextProps } from '../types/songTypes';

export function MarqueeLyricText({ children }: MarqueeLyricTextProps): ReactElement {
  const { outerRef, innerRef, overflow } = useMarqueeOverflow(children);

  return (
    <div ref={outerRef} className="ov-lrc-marquee-wrap">
      <span
        ref={innerRef}
        className={overflow > 0 ? 'ov-lrc-marquee-inner scrolling' : 'ov-lrc-marquee-inner'}
        style={overflow > 0 ? { '--marquee-dist': `${-overflow}px`, '--marquee-dur': `${Math.max(3, overflow / 30)}s` } as CSSProperties : undefined}
      >
        {children}
      </span>
    </div>
  );
}
