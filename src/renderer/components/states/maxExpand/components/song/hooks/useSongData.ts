

import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../../../store/slices';
import { usePendingSeek } from '../../../../../hooks/usePendingSeek';
import { findCurrentIndex } from '../../../../lyrics/utils/findCurrentIndex';
import { useLyricsSettings } from '../../../../lyrics/hooks/useLyricsSettings';
import buildSongLyricBlocks from '../utils/buildSongLyricBlocks';
import type { SongData } from '../types/songTypes';

export default function useSongData(): SongData {
  const { karaokeEnabled } = useLyricsSettings();
  const { mediaInfo, coverImage, dominantColor, isMusicPlaying, isPlaying, syncedLyrics, translationLyrics, lyricsLoading, currentPositionMs, currentDurationMs } = useIslandStore(useShallow((store) => ({
    mediaInfo: store.mediaInfo,
    coverImage: store.coverImage,
    dominantColor: store.dominantColor,
    isMusicPlaying: store.isMusicPlaying,
    isPlaying: store.isPlaying,
    syncedLyrics: store.syncedLyrics,
    translationLyrics: store.translationLyrics,
    lyricsLoading: store.lyricsLoading,
    currentPositionMs: store.currentPositionMs,
    currentDurationMs: store.currentDurationMs,
  })));
  
  const trackKey = `${mediaInfo.title}\n${mediaInfo.artist}\n${mediaInfo.album}`;
  const { pendingSeek, commitSeek } = usePendingSeek(trackKey);
  const blocks = useMemo(() => buildSongLyricBlocks(syncedLyrics, translationLyrics), [syncedLyrics, translationLyrics]);
  const positionMs = pendingSeek?.targetMs ?? currentPositionMs;
  const currentIndex = findCurrentIndex(blocks, positionMs);
  const canSeek = isMusicPlaying && Number.isFinite(currentDurationMs) && currentDurationMs > 0;
  const hasLyrics = isMusicPlaying && !lyricsLoading && blocks.length > 0;
  const showSkeleton = isMusicPlaying && lyricsLoading;
  return { mediaInfo, coverImage, dominantColor, isMusicPlaying, isPlaying, syncedLyrics, lyricsLoading, currentDurationMs, trackKey, blocks, positionMs, currentIndex, karaokeEnabled, canSeek, hasLyrics, showSkeleton, commitSeek };
}
