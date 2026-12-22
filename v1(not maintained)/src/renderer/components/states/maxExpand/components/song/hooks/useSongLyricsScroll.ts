

/**
 * @file useSongLyricsScroll.ts
       
 */

import { useCallback, useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { useIslandContentActive } from '../../../../../hooks/islandContentActivity';
import { SONG_LYRICS_BROWSE_DELAY_MS, SONG_LYRICS_BROWSE_KEYS } from '../config/songConstants';
import useSongLyricsWheel from './useSongLyricsWheel';
import type { SongLyricsScrollOptions, SongLyricsScrollResult, SongScrollContext } from '../types/songTypes';

export default function useSongLyricsScroll(options: SongLyricsScrollOptions): SongLyricsScrollResult {
  const { trackKey, syncedLyrics, currentIndex, blocks, hasLyrics, canSeek, currentDurationMs, commitSeek } = options;
  const lyricsRef = useRef<HTMLDivElement>(null);
  const browsingUntilRef = useRef(0);
  const followTimerRef = useRef<number | null>(null);
  const initialLineRef = useRef<number | null>(null);
  const scrollContextRef = useRef<SongScrollContext | null>(null);
  const entryPendingRef = useRef(true);
  const centerOnEntryRef = useRef(false);
  const contentActive = useIslandContentActive();
  useSongLyricsWheel(lyricsRef, blocks, currentIndex, hasLyrics && contentActive);

  useEffect(() => {
    if (!contentActive) {
      entryPendingRef.current = true;
      browsingUntilRef.current = 0;
      if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);
      return;
    }
    const previous = scrollContextRef.current;
    if (entryPendingRef.current || !previous || previous.trackKey !== trackKey || previous.lyrics !== syncedLyrics || previous.visible !== hasLyrics) {
      scrollContextRef.current = { trackKey, lyrics: syncedLyrics, visible: hasLyrics };
      browsingUntilRef.current = 0;
      if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);

      if (entryPendingRef.current && hasLyrics) {
        entryPendingRef.current = false;
        centerOnEntryRef.current = true;
        initialLineRef.current = null;
      } else {

        initialLineRef.current = currentIndex;
        lyricsRef.current?.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (initialLineRef.current !== currentIndex) {
      initialLineRef.current = null;
    }
  }, [trackKey, syncedLyrics, hasLyrics, currentIndex, contentActive]);

  const followLyrics = useCallback((): void => {
    if (!contentActive || initialLineRef.current !== null) return;
    const container = lyricsRef.current;
    const active = container?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!container) return;
    if (!active) {
      if (centerOnEntryRef.current) container.scrollTo({ top: 0, behavior: 'instant' });
      centerOnEntryRef.current = false;
      return;
    }
    const top = active.offsetTop - (container.clientHeight - active.offsetHeight) / 2;
    container.scrollTo({ top: Math.max(0, top), behavior: centerOnEntryRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    centerOnEntryRef.current = false;
  }, [contentActive]);

  useEffect(() => {
    const scheduleFollow = (): void => {
      if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);
      followTimerRef.current = window.setTimeout(followLyrics, Math.max(0, browsingUntilRef.current - Date.now()));
    };
    const container = lyricsRef.current;
    const observer = new ResizeObserver(scheduleFollow);
    if (contentActive && hasLyrics && container) {
      scheduleFollow();
      observer.observe(container);
    }
    return () => {
      if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);
      observer.disconnect();
    };
  }, [currentIndex, blocks, hasLyrics, followLyrics, contentActive]);

  const handleBrowse = useCallback((): void => {

    browsingUntilRef.current = Date.now() + SONG_LYRICS_BROWSE_DELAY_MS;
    initialLineRef.current = null;
    centerOnEntryRef.current = false;
    if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);
    followTimerRef.current = window.setTimeout(followLyrics, SONG_LYRICS_BROWSE_DELAY_MS);
  }, [followLyrics]);
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>): void => {

    if (event.key === 'Tab') event.stopPropagation();
    if (SONG_LYRICS_BROWSE_KEYS.includes(event.key)) handleBrowse();
  }, [handleBrowse]);
  const handleSeek = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    if (!canSeek) return;
    browsingUntilRef.current = 0;
    initialLineRef.current = null;
    centerOnEntryRef.current = false;
    commitSeek(Math.min(currentDurationMs, Math.max(0, Number(event.currentTarget.dataset.time))));
    if (followTimerRef.current !== null) window.clearTimeout(followTimerRef.current);
    followTimerRef.current = window.setTimeout(followLyrics, 0);
  }, [canSeek, commitSeek, currentDurationMs, followLyrics]);
  return { lyricsRef, handleBrowse, handleKeyDown, handleSeek };
}
