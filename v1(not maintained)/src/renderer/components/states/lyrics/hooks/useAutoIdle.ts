

import { useEffect } from 'react';

export function useAutoIdle(isMusicPlaying: boolean, setIdle: () => void): void {
  useEffect(() => {
    if (!isMusicPlaying) setIdle();
  }, [isMusicPlaying, setIdle]);
}
