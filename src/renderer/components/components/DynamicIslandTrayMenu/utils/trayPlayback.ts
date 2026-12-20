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
 * @file trayPlayback.ts
       
 */

import type { TrayNowPlaying } from '../types';

export function hasPlaybackTimeline(nowPlaying: TrayNowPlaying | null): nowPlaying is TrayNowPlaying {
  return nowPlaying !== null && nowPlaying.durationMs > 0;
}

export function estimatePlaybackPosition(nowPlaying: TrayNowPlaying, now: number): number {
  const elapsed = nowPlaying.isPlaying ? Math.max(0, now - nowPlaying.positionTimestampMs) * nowPlaying.playbackRate : 0;
  const position = nowPlaying.positionMs + elapsed;
  return nowPlaying.durationMs > 0 ? Math.min(nowPlaying.durationMs, position) : position;
}

export function formatPlaybackTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}
