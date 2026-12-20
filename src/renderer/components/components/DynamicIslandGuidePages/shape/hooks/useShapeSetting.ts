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
 * @file useShapeSetting.ts
       
 */

import { useState, useCallback, useEffect } from 'react';
import type { IslandShapeMode } from '../../../../../store/types';

interface UseShapeSettingReturn {

  mode: IslandShapeMode;

  setMode: (mode: IslandShapeMode) => void;
}

export function useShapeSetting(): UseShapeSettingReturn {
  const [mode, setModeState] = useState<IslandShapeMode>('notch');

  useEffect(() => {
    window.api.shapeModeGet().then((val) => {
      const safe: IslandShapeMode = val === 'notch' || val === 'pill' ? val : 'notch';
      setModeState(safe);
    }).catch(() => { });
  }, []);

  useEffect(() => {
    const unsub = window.api.onSettingsChanged((channel, value) => {
      if (channel === 'island:shape-mode') {
        const safe: IslandShapeMode = value === 'notch' || value === 'pill' ? value : 'notch';
        setModeState(safe);
      }
    });
    return unsub;
  }, []);

  const setMode = useCallback((newMode: IslandShapeMode): void => {
    setModeState(newMode);
    window.api.shapeModeSet(newMode).catch(() => { });
  }, []);

  return { mode, setMode };
}
