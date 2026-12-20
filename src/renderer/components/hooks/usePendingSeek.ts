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
 * @file usePendingSeek.ts
       
 */

import { useCallback, useEffect, useState } from 'react';
import type { NowPlayingInfo } from '../../../tauri/types/media';

const SEEK_CONFIRM_TIMEOUT_MS = 1000;

const SEEK_CONFIRM_TOLERANCE_MS = 1500;

export interface PendingSeek {

  targetMs: number;

  committedAt: number;

  trackKey: string;
}

interface PendingSeekControls {

  pendingSeek: PendingSeek | null;

  commitSeek: (targetMs: number) => void;
}

export function confirmsSeek(info: NowPlayingInfo, seek: PendingSeek): boolean {
  const sampledAt = info.positionTimestampMs;
  if (typeof sampledAt !== 'number' || !(sampledAt >= seek.committedAt)) return false;
  const elapsedMs = info.isPlaying ? (sampledAt - seek.committedAt) * (info.playbackRate ?? 1) : 0;
  return Math.abs(info.position_ms - (seek.targetMs + elapsedMs)) <= SEEK_CONFIRM_TOLERANCE_MS;
}

export function usePendingSeek(trackKey: string): PendingSeekControls {
  const [pendingSeek, setPendingSeek] = useState<PendingSeek | null>(null);

  useEffect(() => {
    if (!pendingSeek) return undefined;

    const settle = (): void => setPendingSeek((current) => (current === pendingSeek ? null : current));
    const timer = window.setTimeout(settle, SEEK_CONFIRM_TIMEOUT_MS);
    const unsubscribe = window.api.onNowPlayingInfo((info) => {
      if (!info?.title || confirmsSeek(info, pendingSeek)) settle();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [pendingSeek]);

  const commitSeek = useCallback((targetMs: number): void => {
    const seek: PendingSeek = { targetMs, trackKey, committedAt: Date.now() };
    const revert = (): void => setPendingSeek((current) => (current === seek ? null : current));

    const forward = async (): Promise<void> => {
      if (!(await window.api.mediaSeek(targetMs))?.success) revert();
    };
    setPendingSeek(seek);
    // eslint-disable-next-line promise/prefer-await-to-then
    forward().catch(revert);
  }, [trackKey]);

  return { commitSeek, pendingSeek: pendingSeek?.trackKey === trackKey ? pendingSeek : null };
}
