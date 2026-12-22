

import { getSyllableProgress } from '../utils/songUtils';
import type { CSSProperties, ReactElement } from 'react';
import type { KaraokeSyllableLineProps } from '../types/songTypes';

export function KaraokeSyllableLine({
  syllables,
  lineStartMs,
  posMs,
}: KaraokeSyllableLineProps): ReactElement {
  return (
    <>
      {syllables.map((syl, i) => {
        const prog = getSyllableProgress(syl, lineStartMs, posMs);
        return (
          <span
            key={i}
            className="ov-lrc-syllable"
            style={{ '--syl-prog': `${(prog * 100).toFixed(2)}%` } as CSSProperties}
          >
            {syl.text}
          </span>
        );
      })}
    </>
  );
}
