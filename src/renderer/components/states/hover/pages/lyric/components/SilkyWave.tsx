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
 * @file SilkyWave.tsx
       
 */

import type { ReactElement } from 'react';
import type { SilkyWaveProps } from '../types/silkyWaveTypes';
import { useSilkyWave } from '../hooks/useSilkyWave';

export function SilkyWave({
  color,
  playing,
}: SilkyWaveProps): ReactElement {
  const canvasRef = useSilkyWave(color, playing);

  return (
    <canvas
      ref={canvasRef}
      className="lrc-wave-canvas"
    />
  );
}
