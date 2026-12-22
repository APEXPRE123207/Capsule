

import type { ReactElement } from 'react';
import type { SyncedLyricSyllable } from '../../../../store/types';

interface KaraokeSyllableLineProps {
  syllables: SyncedLyricSyllable[];
  lineStartMs: number;
  posMs: number;
}

export function KaraokeSyllableLine({
  syllables,
  lineStartMs,
  posMs,
}: KaraokeSyllableLineProps): ReactElement {
  return (
    <>
      {syllables.map((syl, i) => {
        const sylStart = lineStartMs + syl.start_offset_ms;
        const sylEnd = sylStart + syl.duration_ms;
        let prog = 0;
        if (posMs >= sylEnd) prog = 1;
        else if (posMs > sylStart && syl.duration_ms > 0) {
          prog = (posMs - sylStart) / syl.duration_ms;
        }
        return (
          <span
            key={i}
            className="lyrics-syllable"
            style={{ '--syl-prog': `${(prog * 100).toFixed(2)}%` } as React.CSSProperties}
          >
            {syl.text}
          </span>
        );
      })}
    </>
  );
}
