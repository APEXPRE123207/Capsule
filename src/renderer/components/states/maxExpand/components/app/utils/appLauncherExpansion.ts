

import { ICON_GAP, MAX_SEPARATION_PASSES, SEPARATION_TOLERANCE } from '../config/appLauncherExpansionConfig';
import type { AppLauncherExpansionPosition, AppLauncherHoverOffset } from '../types/appLauncherTypes';

export function getAppLauncherExpansionOffsets(
  positions: readonly AppLauncherExpansionPosition[],
  activeIndex: number,
  scale: number,
): AppLauncherHoverOffset[] {
  const active = positions[activeIndex];
  if (!active || scale <= 1 || !Number.isFinite(scale)) {
    return positions.map(() => ({ x: 0, y: 0 }));
  }

  const gap = ICON_GAP * Math.min(1, scale - 1);
  const radii = positions.map((position, index) => position.width * (index === activeIndex ? scale : 1) / 2);
  const centers = positions.map((position, index) => {
    if (index === activeIndex) return { x: position.x, y: position.y };
    const dx = position.x - active.x;
    const dy = position.y - active.y;
    const distance = Math.hypot(dx, dy);
    const clearance = radii[activeIndex] + radii[index] + gap;
    if (distance >= clearance) return { x: position.x, y: position.y };
    const angle = distance === 0 ? index * Math.PI * 2 / positions.length : Math.atan2(dy, dx);
    return {
      x: active.x + Math.cos(angle) * clearance,
      y: active.y + Math.sin(angle) * clearance,
    };
  });

  for (let pass = 0; pass < MAX_SEPARATION_PASSES; pass += 1) {
    let greatestOverlap = 0;
    centers.forEach((first, firstIndex) => {
      centers.forEach((second, secondIndex) => {
        if (secondIndex <= firstIndex) return;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const distance = Math.hypot(dx, dy);
        const overlap = radii[firstIndex] + radii[secondIndex] + gap - distance;
        if (overlap <= 0) return;
        greatestOverlap = Math.max(greatestOverlap, overlap);
        const unitX = distance === 0 ? 1 : dx / distance;
        const unitY = distance === 0 ? 0 : dy / distance;
        const displacement = overlap + SEPARATION_TOLERANCE;
        const firstShare = secondIndex === activeIndex ? 1 : .5;
        const secondShare = firstIndex === activeIndex ? 1 : .5;
        if (firstIndex !== activeIndex) {
          centers[firstIndex].x -= unitX * displacement * firstShare;
          centers[firstIndex].y -= unitY * displacement * firstShare;
        }
        if (secondIndex !== activeIndex) {
          centers[secondIndex].x += unitX * displacement * secondShare;
          centers[secondIndex].y += unitY * displacement * secondShare;
        }
      });
    });
    if (greatestOverlap <= SEPARATION_TOLERANCE) break;
  }

  return centers.map((center, index) => ({
    x: center.x - positions[index].x,
    y: center.y - positions[index].y,
  }));
}
