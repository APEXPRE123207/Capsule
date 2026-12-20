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
 * @file useBrightness.ts
       
 */

import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { BRIGHTNESS_UPDATE_DELAY_MS } from '../config/brightnessConfig';

interface UseBrightnessReturn {
  brightness: number;
  isAvailable: boolean;
  handleBrightnessChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useBrightness(): UseBrightnessReturn {
  const [brightness, setBrightness] = useState(50);
  const [isAvailable, setIsAvailable] = useState(false);
  const updateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    window.api.getBrightness().then((value) => {
      if (cancelled || value === null) return;
      setBrightness(value);
      setIsAvailable(true);
    }).catch(() => {
      if (!cancelled) setIsAvailable(false);
    });

    return () => {
      cancelled = true;
      if (updateTimerRef.current) clearTimeout(updateTimerRef.current);
    };
  }, []);

  const handleBrightnessChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    const nextBrightness = Number(event.target.value);
    setBrightness(nextBrightness);

    if (updateTimerRef.current) clearTimeout(updateTimerRef.current);
    updateTimerRef.current = setTimeout(() => {
      void window.api.setBrightness(nextBrightness);
    }, BRIGHTNESS_UPDATE_DELAY_MS);
  }, []);

  return { brightness, isAvailable, handleBrightnessChange };
}
