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
 * @file BrightnessControl.tsx
       
 */

import { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useBrightness } from '../hooks/useBrightness';

export function BrightnessControl(): ReactElement {
  const { t } = useTranslation();
  const { brightness, isAvailable, handleBrightnessChange } = useBrightness();

  return (
    <div className="brightness-panel">
      <div className="timer-title-row">
        <div className="timer-title">
          <span className="text-[10px] text-[var(--color-island-text)] leading-tight">
            {t('hover.brightness.title', { defaultValue: 'Screen brightness' })}
          </span>
        </div>
        <span className="text-[10px] text-[var(--color-island-text)] opacity-60 leading-tight ml-2">
          {t('hover.brightness.hint', { defaultValue: 'Drag to adjust' })}
        </span>
      </div>
      <div className="brightness-control-row">
        <input
          className="brightness-slider"
          type="range"
          min="0"
          max="100"
          step="1"
          value={brightness}
          disabled={!isAvailable}
          onChange={handleBrightnessChange}
          aria-label={t('hover.brightness.sliderLabel', { defaultValue: 'Screen brightness' })}
        />
        <span className="brightness-value">
          {isAvailable ? `${brightness}%` : t('hover.brightness.unavailable', { defaultValue: 'Unavailable' })}
        </span>
      </div>
    </div>
  );
}