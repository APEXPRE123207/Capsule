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
 * @file useIslandEscapeNavigation.ts
       
 */

import { useEffect } from 'react';
import type { IslandState } from './useDynamicIslandShell';
import type { HoverLeaveTarget } from './hoverLeaveTarget';

interface UseIslandEscapeNavigationOptions {
  state: IslandState;
  setIdle: (force?: boolean) => void;
  setHover: () => void;
  setExpanded: () => void;
  setLyrics: () => void;
  setLyricsTranslation: () => void;

  resolveLeaveTarget: () => HoverLeaveTarget;
}

export function getEscapeNavigationTarget(state: IslandState): IslandState | null {
  if (state === 'maxExpand') return 'expanded';
  if (state === 'expanded') return 'hover';
  if (state === 'questionnaire') return 'hover';
  if (state === 'hover') return 'idle';
  return null;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return target.isContentEditable || tagName === 'input' || tagName === 'textarea' || tagName === 'select';
}

function hasLocalEscapeOwner(): boolean {
  return document.querySelector('.album-viewer, .slider-captcha-overlay') !== null;
}

export function useIslandEscapeNavigation(options: UseIslandEscapeNavigationOptions): void {
  const {
    state,
    setIdle,
    setHover,
    setExpanded,
    setLyrics,
    setLyricsTranslation,
    resolveLeaveTarget,
  } = options;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
      if (isEditableTarget(event.target) || hasLocalEscapeOwner()) return;

      const target = getEscapeNavigationTarget(state);
      if (target === null) return;

      event.preventDefault();
      if (target === 'expanded') {
        setExpanded();
        return;
      }

      if (target === 'hover') {
        setHover();
        return;
      }

      const leaveTarget = resolveLeaveTarget();
      if (leaveTarget === 'lyrics') setLyrics();
      else if (leaveTarget === 'lyricsTranslation') setLyricsTranslation();
      else setIdle();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, setExpanded, setHover, setIdle, setLyrics, setLyricsTranslation, resolveLeaveTarget]);
}