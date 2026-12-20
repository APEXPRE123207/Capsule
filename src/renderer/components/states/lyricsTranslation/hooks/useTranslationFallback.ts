

import { useEffect } from 'react';
import type { LyricLine } from '../../../../api/lyrics/lrcApi';
import useIslandStore from '../../../../store/slices';

export function useTranslationFallback(translationLines: LyricLine[] | null): void {
  useEffect(() => {
    if (!translationLines || translationLines.length === 0) {
      useIslandStore.getState().setLyrics();
    }
  }, [translationLines]);
}
