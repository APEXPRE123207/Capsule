

import { NAV_DOT_DEFAULT_LABELS } from '../config/expandConfig';
import type { NavDotId } from '../types/expandTypes';

export function getNavLabel(
  tab: NavDotId,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  return t(`expanded.nav.${tab}`, { defaultValue: NAV_DOT_DEFAULT_LABELS[tab] ?? NAV_DOT_DEFAULT_LABELS.maxExpand });
}
