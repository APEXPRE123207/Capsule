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
 * @file ProcessIndicator.tsx
       
 */

import type { CSSProperties, ReactElement } from 'react';
import type { ProcessIndicatorProps } from '../types';
import { PROGRESS_ANIMATION_MS } from '../config';
import { useProcessIndicator } from '../hooks/useProcessIndicator';
import '../styles/process-indicator.css';

export function ProcessIndicator({ total, current }: ProcessIndicatorProps): ReactElement {
  const segments = useProcessIndicator(total, current);
  const style = { '--process-indicator-duration': `${PROGRESS_ANIMATION_MS}ms` } as CSSProperties;

  return (
    <div className="process-indicator" style={style}>
      {segments.map((segment, i) => (
        <div
          key={i}
          className={`process-indicator-segment ${segment.status}${segment.motion !== 'none' ? ` ${segment.motion}` : ''}`}
        />
      ))}
    </div>
  );
}
