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
 * @file useDynamicIslandShell.ts
       
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import useIslandStore from '../../store/isLandStore';
import { getIslandMorphDuration } from '../../store/constants/islandTransition';
import { completeIslandWindowTransition, getIslandWindowTransitionId, subscribeIslandWindowTransition } from '../../utils/islandWindowTransition';
import type { IslandState } from '../../store/types';

const MUSIC_OUTER_GLOW_EFFECT_STORE_KEY = 'music-outer-glow-effect-enabled';

export type { IslandState };

interface UseDynamicIslandShellOptions {
  state: IslandState;
  animationSpeed: string;
  springAnimation: boolean;
  isMusicPlaying: boolean;
  coverImage: string | null;
  isPlaying: boolean;
  setHover: () => void;
  setExpanded: () => void;
  setCli: () => void;
  setHoverTab: (tab: 'time' | 'lyrics' | 'weather' | 'expand') => void;
  hasActiveCliSessionRef: React.MutableRefObject<boolean>;
  idleClickExpandRef: React.MutableRefObject<boolean>;
  isHoveringRef: React.MutableRefObject<boolean>;

  forceClickToHover?: boolean;
}

interface DynamicIslandShellState {
  morphing: boolean;
  fromState: string;
  showGlow: string | null;
  handleIslandClick: () => void;
}

export function useDynamicIslandShell(options: UseDynamicIslandShellOptions): DynamicIslandShellState {
  const {
    state,
    animationSpeed,
    springAnimation,
    isMusicPlaying,
    coverImage,
    isPlaying,
    setHover,
    setExpanded,
    setCli,
    setHoverTab,
    hasActiveCliSessionRef,
    idleClickExpandRef,
    isHoveringRef,
    forceClickToHover = false,
  } = options;

  const prevStateRef = useRef(state);
  const transitionId = useSyncExternalStore(subscribeIslandWindowTransition, () => getIslandWindowTransitionId('state'));
  const morphingRef = useRef(false);
  const [morphing, setMorphing] = useState(false);
  const [fromState, setFromState] = useState('');
  const [glowEffectEnabled, setGlowEffectEnabled] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(MUSIC_OUTER_GLOW_EFFECT_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setGlowEffectEnabled(value);
    }).catch(() => { });

    const handler = (e: Event): void => {
      if (cancelled) return;
      const val = (e as CustomEvent).detail;
      if (typeof val === 'boolean') setGlowEffectEnabled(val);
    };
    window.addEventListener('music-outer-glow-effect-changed', handler);

    return () => {
      cancelled = true;
      window.removeEventListener('music-outer-glow-effect-changed', handler);
    };
  }, []);

  useLayoutEffect(() => {
    let completionFrame = 0;
    const completeOnNextFrame = (): void => {
      if (transitionId) {
        completionFrame = requestAnimationFrame(() => completeIslandWindowTransition(transitionId));
      }
    };
    if (prevStateRef.current !== state) {
      setFromState(prevStateRef.current);
      prevStateRef.current = state;
    } else if (!morphingRef.current) {
      completeOnNextFrame();
      return () => { if (completionFrame) cancelAnimationFrame(completionFrame); };
    }
    morphingRef.current = true;
    setMorphing(true);
    const id = setTimeout(() => {
      morphingRef.current = false;
      setMorphing(false);
      setFromState('');
      completeOnNextFrame();
    }, getIslandMorphDuration(animationSpeed, springAnimation));
    return () => {
      clearTimeout(id);
      if (completionFrame) cancelAnimationFrame(completionFrame);
    };
  }, [state, animationSpeed, springAnimation, transitionId]);

  const handleIslandClick = useCallback(() => {

    const clickToHoverStates = state === 'idle' || state === 'lyrics' || state === 'lyricsTranslation' || (state as string) === 'agentVoiceInput';
    if (clickToHoverStates && (forceClickToHover || idleClickExpandRef.current)) {
      isHoveringRef.current = true;
      setHover();
      if (state === 'lyrics' || state === 'lyricsTranslation') {
        setHoverTab('lyrics');
      }
      return;
    }

    if (state === 'hover') {
      setExpanded();
      return;
    }

    if (state === 'expanded' || state === 'maxExpand' || state === 'announcement') {
      const store = useIslandStore.getState();
      const launcherVisible = store.maxExpandAppModeEnabled && store.maxExpandLauncherVisible;

      if (state === 'maxExpand' && !launcherVisible && hasActiveCliSessionRef.current && store.maxExpandTab === 'cli') {
        setCli();
        return;
      }
      setHover();
    }
  }, [state, setExpanded, setHover, setCli, setHoverTab, hasActiveCliSessionRef, idleClickExpandRef, isHoveringRef, forceClickToHover]);

  return {
    morphing,
    fromState,
    showGlow: glowEffectEnabled && isMusicPlaying && coverImage ? (isPlaying ? 'playing' : 'paused') : null,
    handleIslandClick,
  };
}
