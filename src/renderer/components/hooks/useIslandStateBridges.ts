/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file useIslandStateBridges.ts
       
 */

import { useEffect, useState } from 'react';
import { subscribeLyricsEnabled, useLyricsDisplayStore } from '../../store/lyricsDisplayStore';
import type { SyncedLyricLine, TimerState } from '../../store/types';
import type { TranslationLyricsResult } from '../../api/lyrics/lrcApi';
import type { IslandState } from './useDynamicIslandShell';
import useIslandStore from '../../store/isLandStore';
import { isCurrentLyricIdenticalToTranslation } from '../states/lyrics/utils/isCurrentLyricIdenticalToTranslation';

interface UseIslandStateBridgesOptions {
  state: IslandState;
  timerState: TimerState;
  isPlaying: boolean;
  syncedLyrics: SyncedLyricLine[] | null;
  lyricsLoading: boolean;
  translationLyrics: TranslationLyricsResult | null;
  setLyrics: () => void;
  setLyricsTranslation: () => void;
  setAgentVoiceInput: () => void;
  setIdle: (force?: boolean) => void;
}

export function useIslandStateBridges(options: UseIslandStateBridgesOptions): void {
  const {
    state,
    timerState,
    isPlaying,
    syncedLyrics,
    lyricsLoading,
    translationLyrics,
    setLyrics,
    setLyricsTranslation,
    setAgentVoiceInput,
    setIdle,
  } = options;

  const isCurrentTranslationIdentical = useIslandStore((store) => (
    (store.state === 'idle' || store.state === 'lyrics')
    && isCurrentLyricIdenticalToTranslation(store.syncedLyrics, store.translationLyrics, store.currentPositionMs)
  ));

  const songTitleMode = useLyricsDisplayStore((store) => store.lyricsEnabled === false);
  const hasSongTitle = useIslandStore((store) => Boolean(store.mediaInfo.title));
  const uiStateLocked = useIslandStore((store) => store.uiStateLocked);
  useEffect(() => subscribeLyricsEnabled(), []);

  const [lyricsTranslationEnabled, setLyricsTranslationEnabled] = useState<boolean>(true);
  useEffect(() => {
    window.api.musicLyricsTranslationEnabledGet().then(setLyricsTranslationEnabled).catch(() => { });
    const unsub = window.api.onSettingsChanged((channel, value) => {
      if (channel === 'music:lyrics-translation-enabled') setLyricsTranslationEnabled(value as boolean);
    });
    const onLocal = (e: Event) => {
      const { channel, value } = (e as CustomEvent).detail;
      if (channel === 'music:lyrics-translation-enabled') setLyricsTranslationEnabled(value);
    };
    window.addEventListener('island:setting-changed', onLocal);
    return () => { unsub(); window.removeEventListener('island:setting-changed', onLocal); };
  }, []);

  useEffect(() => {
    const unsub = window.api?.onAgentVoiceInputState?.((active: boolean) => {
      const currentState = state;
      if (active) {
        if (currentState === 'expanded' || currentState === 'maxExpand') return;
        setAgentVoiceInput();
      } else {
        if (currentState === 'agentVoiceInput') {
          setIdle(true);
        }
      }
    });
    return () => { unsub?.(); };
  }, [state, setAgentVoiceInput, setIdle]);

  useEffect(() => {
    if (state !== 'idle') return;
    if (timerState !== 'idle') return;
    if (!isPlaying) return;

    const hasLyricLine = !songTitleMode && ((syncedLyrics?.length ?? 0) > 0 || lyricsLoading);
    if (!hasLyricLine) {
      if (hasSongTitle) setLyrics();
      return;
    }
    const hasTranslation = translationLyrics?.status === 'available'
      && Boolean(translationLyrics.lines && translationLyrics.lines.length > 0);
    if (hasTranslation && lyricsTranslationEnabled) {

      if (isCurrentTranslationIdentical) {
        setLyrics();
      } else {
        setLyricsTranslation();
      }
    } else {
      setLyrics();
    }
  }, [state, timerState, isPlaying, syncedLyrics, lyricsLoading, translationLyrics, lyricsTranslationEnabled, isCurrentTranslationIdentical, songTitleMode, hasSongTitle, setLyrics, setLyricsTranslation]);

  useEffect(() => {
    if (state !== 'lyrics') return;
    if (!lyricsTranslationEnabled || songTitleMode) return;
    const hasTranslation = translationLyrics?.status === 'available'
      && Boolean(translationLyrics.lines && translationLyrics.lines.length > 0);
    if (hasTranslation) {
      if (isCurrentTranslationIdentical) return;
      setLyricsTranslation();
    }
  }, [state, translationLyrics, lyricsTranslationEnabled, isCurrentTranslationIdentical, songTitleMode, setLyricsTranslation]);

  useEffect(() => {
    if (uiStateLocked) return;
    if (state === 'lyricsTranslation' && (!lyricsTranslationEnabled || songTitleMode)) {
      setLyrics();
    }
  }, [state, lyricsTranslationEnabled, songTitleMode, uiStateLocked, setLyrics]);
}
