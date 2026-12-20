

import type { AppLauncherHoverOffset, AppLauncherPosition } from '../types/appLauncherTypes';

export function getAppLauncherHoverOffsets(
  positions: readonly AppLauncherPosition[],
  activeIndex: number,
): AppLauncherHoverOffset[] {
  const active = positions[activeIndex];
  return positions.map((position) => {
    if (!active) return { x: 0, y: 0 };
    const dx = position.x - active.x;
    const dy = position.y - active.y;
    const distance = Math.hypot(dx, dy);
    const radius = active.width * 1.8;
    if (distance === 0 || distance >= radius) return { x: 0, y: 0 };
    const strength = 24 * (1 - distance / radius);
    return {
      x: Math.round(dx / distance * strength),
      y: Math.round(dy / distance * strength),
    };
  });
}
