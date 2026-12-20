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
 * @file useProcessIndicator.ts
       
 */

import { useLayoutEffect, useRef } from 'react';
import type { ProcessSegment, RenderedProgress } from '../types';
import { createProcessSegments } from '../utils/processIndicatorSegments';

export function useProcessIndicator(total: number, current: number): ProcessSegment[] {
  const previousRef = useRef<RenderedProgress | null>(null);
  const previousProgress = previousRef.current?.total === total ? previousRef.current : null;
  const segments = createProcessSegments(total, current, previousProgress);

  useLayoutEffect(() => {
    previousRef.current = { current, total };
  }, [current, total]);

  return segments;
}
