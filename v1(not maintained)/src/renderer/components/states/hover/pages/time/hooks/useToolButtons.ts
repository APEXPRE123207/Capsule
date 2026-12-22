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
 * @file useToolButtons.ts
       
 */

import { useCallback, useEffect, useState } from 'react';
import type { HoverScreenshotMode } from '../types/timeTabTypes';

const HOVER_SCREENSHOT_MODE_STORE_KEY = 'hover-screenshot-mode';

export function useToolButtons(): {
  handleScreenshot: () => Promise<void>;
  handleTaskManager: () => void;
} {
  const [screenshotMode, setScreenshotMode] = useState<HoverScreenshotMode>('region');

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(HOVER_SCREENSHOT_MODE_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (value === 'display') {
        setScreenshotMode('display');
        return;
      }
      setScreenshotMode('region');
    }).catch(() => {
      if (cancelled) return;
      setScreenshotMode('region');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleScreenshot = useCallback(async () => {
    try {
      if (screenshotMode === 'region') {
        await window.api.startRegionScreenshot();
        return;
      }
      const bytes = await window.api.screenshot();
      if (bytes) {
        const link = document.createElement('a');
        link.download = `screenshot_${Date.now()}.png`;
        const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
        link.href = url;
        try { link.click(); }
        finally { setTimeout(() => URL.revokeObjectURL(url), 0); }
      }
    } catch (err) {
      console.error('[ToolButtons] screenshot error:', err);
    }
  }, [screenshotMode]);

  const handleTaskManager = useCallback(() => {
    window.api.openTaskManager();
  }, []);

  return { handleScreenshot, handleTaskManager };
}
