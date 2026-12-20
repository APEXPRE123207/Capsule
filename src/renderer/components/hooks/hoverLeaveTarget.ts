

import useIslandStore from '../../store/isLandStore';
import { isSongTitleMode } from '../../store/lyricsDisplayStore';
import { isCurrentLyricIdenticalToTranslation } from '../states/lyrics/utils/isCurrentLyricIdenticalToTranslation';

export type HoverLeaveTarget = 'idle' | 'lyrics' | 'lyricsTranslation';

type IslandStoreState = ReturnType<typeof useIslandStore.getState>;

export function resolveHoverLeaveTarget(store: IslandStoreState, leavingHover: boolean): HoverLeaveTarget {
  
  const hasLyricLine = !isSongTitleMode() && ((store.syncedLyrics?.length ?? 0) > 0 || store.lyricsLoading);
  
  const resumeLyrics = store.isPlaying || (leavingHover && store.hoverReturnLyrics && store.isMusicPlaying);
  if (!resumeLyrics || store.timerData.state !== 'idle' || !(hasLyricLine || Boolean(store.mediaInfo.title))) {
    return 'idle';
  }
  const hasTranslation = hasLyricLine && store.translationLyrics?.status === 'available'
    && Boolean(store.translationLyrics.lines && store.translationLyrics.lines.length > 0);
  
  if (!hasTranslation || isCurrentLyricIdenticalToTranslation(store.syncedLyrics, store.translationLyrics, store.currentPositionMs)) {
    return 'lyrics';
  }
  return 'lyricsTranslation';
}

export function resolveEscapeLeaveTarget(): HoverLeaveTarget {
  return resolveHoverLeaveTarget(useIslandStore.getState(), true);
}
