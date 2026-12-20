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
 * @file TimeTab.tsx
       
 */

import type React from 'react';
import { useState } from 'react';
import { ActionButtons } from './ActionButtons';
import { CountdownEdit } from './CountdownEdit';
import { MediaButtons } from './MediaButtons';
import { ToolButtons } from './ToolButtons';
import useIslandStore from '../../../../../../store/slices';
import type { TimePanelMode, TimeTabProps } from '../types/timeTabTypes';

export function TimeTab({
  fullTimeStr,
  lunarStr
}: TimeTabProps): React.ReactElement {
  const [activePanel, setActivePanel] = useState<TimePanelMode>('countdown');
  const temperature = useIslandStore((store) => store.weather?.temperature);
  const tempLabel = typeof temperature === 'number' && Number.isFinite(temperature)
    ? `${Math.round(temperature)}°C`
    : '';

  const handlePanelToggle = (panel: Exclude<TimePanelMode, 'countdown'>): void => {
    setActivePanel((current) => current === panel ? 'countdown' : panel);
  };

  return (
    <div className="time-tab-wrapper">
      <div className="time-tab-left">
        <ActionButtons />
        <MediaButtons
          activePanel={activePanel}
          onPanelToggle={handlePanelToggle}
        />
        <ToolButtons />
      </div>
      <div className="time-tab-divider" />
      <div className="time-tab-center">
        <span className="text-sm text-[var(--color-island-text)] font-medium tabular-nums">
          {fullTimeStr}
        </span>
        <span className="text-xs text-[var(--color-island-text)] opacity-60 tabular-nums">
          {tempLabel ? `${lunarStr} · ${tempLabel}` : lunarStr}
        </span>
      </div>
      <div className="time-tab-divider" />
      <CountdownEdit activePanel={activePanel} />
    </div>
  );
}
