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
 * @file useMarqueeOverflow.ts
       
 */

import { useRef, useState, useEffect, useCallback } from 'react';
import type { RefObject, ReactNode } from 'react';

export interface UseMarqueeOverflowReturn {

  containerRef: RefObject<HTMLDivElement | null>;

  textRef: RefObject<HTMLSpanElement | null>;

  distance: number;
}

export function useMarqueeOverflow(children: ReactNode): UseMarqueeOverflowReturn {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [distance, setDistance] = useState(0);

  const checkOverflow = useCallback((): void => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) {
      setDistance(0);
      return;
    }
    const diff = text.scrollWidth - container.clientWidth;
    setDistance(diff > 0 ? diff : 0);
  }, []);

  useEffect(() => {
    checkOverflow();
    const observer = new ResizeObserver(checkOverflow);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => { observer.disconnect(); };
  }, [checkOverflow, children]);

  return { containerRef, textRef, distance };
}
