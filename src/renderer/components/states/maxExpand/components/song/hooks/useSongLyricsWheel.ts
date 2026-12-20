/*
 * eIsland -     /eIsland
      
 * Copyright (C) 2026 pyisland.com
 * Licensed under the GNU General Public License, version 3 or later.
 */

import { useEffect, type RefObject } from 'react';
import type { SyncedLyricLine } from '../../../../../../store/types';

export default function useSongLyricsWheel(
  containerRef: RefObject<HTMLDivElement | null>,
  lyrics: SyncedLyricLine[],
  currentIndex: number,
  enabled: boolean,
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return undefined;
    const rows = Array.from(container.querySelectorAll<HTMLElement>('.song-lyric-block'));
    let frame: number | null = null;

    const paint = (): void => {
      frame = null;
      const center = container.scrollTop + container.clientHeight / 2;
      const radius = Math.max(180, container.clientHeight * .75);

      const positions = rows.map((row) => Math.max(-1, Math.min(1, (row.offsetTop + row.offsetHeight / 2 - center) / radius)));
      rows.forEach((row, index) => {
        const distance = positions[index];
        const depth = Math.abs(distance);
        const curvature = 1 - Math.cos(depth * Math.PI / 2);
        const arcDistance = Math.min(1, depth * radius / Math.max(1, container.clientHeight / 2));
        row.style.setProperty('--song-wheel-curve', Math.cos(arcDistance * Math.PI / 2).toFixed(3));
        row.style.setProperty('--song-wheel-angle', `${(-distance * 44).toFixed(2)}deg`);
        row.style.setProperty('--song-wheel-depth', `${(-curvature * 54).toFixed(2)}px`);
        row.style.setProperty('--song-wheel-scale', (1 - curvature * .12).toFixed(3));
        row.style.setProperty('--song-wheel-opacity', (1 - depth * .55).toFixed(3));
      });
    };
    const schedulePaint = (): void => {
      if (frame === null) frame = requestAnimationFrame(paint);
    };

    const observer = new ResizeObserver(schedulePaint);
    observer.observe(container);
    const active = rows.find((row) => row.getAttribute('aria-current') === 'true');
    if (active) observer.observe(active);
    container.addEventListener('scroll', schedulePaint, { passive: true });
    schedulePaint();

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      container.removeEventListener('scroll', schedulePaint);
    };
  }, [containerRef, lyrics, currentIndex, enabled]);
}
