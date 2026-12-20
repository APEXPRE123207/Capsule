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
 * @file useVolume.ts
       
 */

import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { VOLUME_UPDATE_DELAY_MS } from '../config/volumeConfig';

interface UseVolumeReturn {
  volume: number;
  isAvailable: boolean;
  handleVolumeChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useVolume(): UseVolumeReturn {
  const [volume, setVolume] = useState(50);
  const [isAvailable, setIsAvailable] = useState(false);
  const updateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    window.api.getVolume().then((value) => {
      if (cancelled || value === null) return;
      setVolume(value);
      setIsAvailable(true);
    }).catch(() => {
      if (!cancelled) setIsAvailable(false);
    });

    return () => {
      cancelled = true;
      if (updateTimerRef.current) clearTimeout(updateTimerRef.current);
    };
  }, []);

  const handleVolumeChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    const nextVolume = Number(event.target.value);
    setVolume(nextVolume);

    if (updateTimerRef.current) clearTimeout(updateTimerRef.current);
    updateTimerRef.current = setTimeout(() => {
      void window.api.setVolume(nextVolume);
    }, VOLUME_UPDATE_DELAY_MS);
  }, []);

  return { volume, isAvailable, handleVolumeChange };
}