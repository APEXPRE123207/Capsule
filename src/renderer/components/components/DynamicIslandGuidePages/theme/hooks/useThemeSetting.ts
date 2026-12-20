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
 * @file useThemeSetting.ts
       
 */

import { useState, useCallback, useEffect } from 'react';
import type { ThemeMode } from '../../../../../utils/theme';
import { setThemeMode } from '../../../../../utils/theme';
import { OPACITY_DEFAULT, OPACITY_MIN, OPACITY_MAX } from '../config/themeOptions';

interface UseThemeSettingReturn {

  mode: ThemeMode;

  opacity: number;

  setMode: (mode: ThemeMode) => void;

  setOpacity: (value: number) => void;
}

export function useThemeSetting(): UseThemeSettingReturn {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [opacity, setOpacityState] = useState<number>(OPACITY_DEFAULT);

  useEffect(() => {
    Promise.all([
      window.api.themeModeGet(),
      window.api.islandOpacityGet(),
    ]).then(([themeMode, op]) => {
      const safe: ThemeMode =
        themeMode === 'dark' || themeMode === 'light' || themeMode === 'system'
          ? themeMode
          : 'dark';
      setModeState(safe);
      setOpacityState(typeof op === 'number' ? op : OPACITY_DEFAULT);
    }).catch(() => { });
  }, []);

  const setMode = useCallback((newMode: ThemeMode): void => {
    setModeState(newMode);
    setThemeMode(newMode).catch(() => { });
  }, []);

  const setOpacity = useCallback((value: number): void => {
    const safe = Math.max(OPACITY_MIN, Math.min(OPACITY_MAX, Math.round(value)));
    setOpacityState(safe);
    window.api.islandOpacitySet(safe).catch(() => { });
  }, []);

  return { mode, opacity, setMode, setOpacity };
}
