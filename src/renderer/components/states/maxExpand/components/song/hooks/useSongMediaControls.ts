

import { useCallback } from 'react';
import type { SongMediaControls } from '../types/songTypes';

export default function useSongMediaControls(): SongMediaControls {
  /* eslint-disable promise/prefer-await-to-then */
  const handlePrev = useCallback((): void => { window.api.mediaPrev().catch(() => undefined); }, []);
  const handlePlayPause = useCallback((): void => { window.api.mediaPlayPause().catch(() => undefined); }, []);
  const handleNext = useCallback((): void => { window.api.mediaNext().catch(() => undefined); }, []);
  /* eslint-enable promise/prefer-await-to-then */
  return { handlePrev, handlePlayPause, handleNext };
}
