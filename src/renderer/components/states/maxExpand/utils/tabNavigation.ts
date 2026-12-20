

import type { NavDotId } from '../config/shellConstants';

export function getAdjacentNavDotId(
  navDots: readonly NavDotId[],
  currentId: NavDotId,
  direction: 1 | -1,
): NavDotId | null {
  if (navDots.length === 0) return null;

  const currentIndex = navDots.indexOf(currentId);
  if (currentIndex < 0) return direction > 0 ? navDots[0] : navDots[navDots.length - 1];

  const nextIndex = (currentIndex + direction + navDots.length) % navDots.length;
  return navDots[nextIndex];
}