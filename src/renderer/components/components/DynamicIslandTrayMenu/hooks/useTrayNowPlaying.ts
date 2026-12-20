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
 * @file useTrayNowPlaying.ts
       
 */

import { useEffect, useRef, useState } from 'react';
import { usePendingSeek } from '../../../hooks/usePendingSeek';
import { estimatePlaybackPosition } from '../utils/trayPlayback';
import type { NowPlayingInfo } from '../../../../../tauri/types/media';
import type { TrayNowPlaying } from '../types';

interface TrayNowPlayingControls {

  nowPlaying: TrayNowPlaying | null;

  loading: boolean;

  togglePlayback: () => void;

  playPrevious: () => void;

  playNext: () => void;

  seekTo: (positionMs: number) => void;
}

function nonNegative(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

export function toTrayNowPlaying(info: NowPlayingInfo | null, previous: TrayNowPlaying | null): TrayNowPlaying | null {
  if (!info?.title) return null;
  const sameTrack = previous?.title === info.title && previous.artist === info.artist;
  const thumbnail = info.thumbnail === undefined ? (sameTrack ? previous.thumbnail : null) : info.thumbnail;
  return {
    title: info.title,
    artist: info.artist ?? '',
    isPlaying: Boolean(info.isPlaying),
    thumbnail: thumbnail || null,
    durationMs: nonNegative(info.duration_ms, 0),
    positionMs: nonNegative(info.position_ms, 0),
    positionTimestampMs: nonNegative(info.positionTimestampMs, Date.now()),
    playbackRate: nonNegative(info.playbackRate, 1),
  };
}

export function useTrayNowPlaying(openCount: number): TrayNowPlayingControls {
  const [nowPlaying, setNowPlaying] = useState<TrayNowPlaying | null>(null);
  const [loading, setLoading] = useState(true);
  const playbackVersionRef = useRef(0);
  const { pendingSeek, commitSeek } = usePendingSeek(nowPlaying ? `${nowPlaying.title}\n${nowPlaying.artist}` : '');

  useEffect(() => window.api.onNowPlayingInfo((info) => {
    playbackVersionRef.current += 1;
    setNowPlaying((previous) => toTrayNowPlaying(info, previous));
    setLoading(false);
  }), []);

  useEffect(() => {
    if (openCount === 0) return undefined;
    let cancelled = false;
    const playbackVersion = playbackVersionRef.current;
    window.api.mediaCurrentInfoGet()
      // eslint-disable-next-line promise/prefer-await-to-then
      .then((info) => {

        if (!cancelled && playbackVersion === playbackVersionRef.current) {
          setNowPlaying((previous) => toTrayNowPlaying(info, previous));
        }
      })
      .catch(() => undefined)
      // eslint-disable-next-line promise/prefer-await-to-then
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [openCount]);


  const togglePlayback = (): void => {
    if (!nowPlaying) return;
    playbackVersionRef.current += 1;
    const now = Date.now();
    setNowPlaying({
      ...nowPlaying,
      isPlaying: !nowPlaying.isPlaying,
      positionMs: estimatePlaybackPosition(nowPlaying, now),
      positionTimestampMs: now,
    });
    window.api.mediaPlayPause().catch(() => undefined);
  };
  const playPrevious = (): void => {
    if (nowPlaying) window.api.mediaPrev().catch(() => undefined);
  };
  const playNext = (): void => {
    if (nowPlaying) window.api.mediaNext().catch(() => undefined);
  };
  const seekTo = (targetMs: number): void => {
    if (nowPlaying) commitSeek(targetMs);
  };


  const displayed = nowPlaying && pendingSeek
    ? { ...nowPlaying, positionMs: pendingSeek.targetMs, positionTimestampMs: pendingSeek.committedAt }
    : nowPlaying;

  return { loading, togglePlayback, playPrevious, playNext, seekTo, nowPlaying: displayed };
}
