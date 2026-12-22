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
 * @file useSmtcAccentColor.ts
       
 */

import { useState, useEffect } from 'react';
import { runtime } from '../utils/smtcStore';
import { ensureInitialized } from '../utils/smtcActions';
import { DEFAULT_ACCENT_COLOR } from '../../../DynamicIslandSharedWaveEffect/utils/constants';

export function useSmtcAccentColor(): [number, number, number] {
  const [accent, setAccent] = useState<[number, number, number]>(DEFAULT_ACCENT_COLOR);

  useEffect(() => {
    const listener = (): void => {
      const [r, g, b] = runtime.dominantColor;

      if (r === 0 && g === 0 && b === 0) {
        setAccent(DEFAULT_ACCENT_COLOR);
      } else {
        setAccent([r / 255, g / 255, b / 255]);
      }
    };
    runtime.listeners.add(listener);
    ensureInitialized();

    listener();
    return () => { runtime.listeners.delete(listener); };
  }, []);

  return accent;
}
