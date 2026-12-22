

import { HOVER_LOADING_TAB } from '../config/expandConfig';
import type { ExpandTab } from '../../../../store/types';
import type { ExpandLoadingTab, NavDotId } from '../types/expandTypes';

export function buildNavDots(
  navLayoutConfig: readonly { id: string; visible: boolean }[],
  hasAvailableMaxExpandTab: boolean,
): NavDotId[] {
  const visibleTabs = navLayoutConfig
    .filter((item) => item.visible)
    .map((item) => item.id as ExpandTab);
  const maxExpandDots = hasAvailableMaxExpandTab ? ['maxExpand' as NavDotId] : [];
  return ['hover', ...visibleTabs, ...maxExpandDots];
}

export function getVisibleExpandTabs(navDots: NavDotId[]): ExpandTab[] {
  return navDots.filter((tab): tab is ExpandTab => tab !== 'hover' && tab !== 'maxExpand');
}

export function resolveSlideDirection(navDots: NavDotId[], current: NavDotId, next: NavDotId): 'left' | 'right' {
  return navDots.indexOf(next) >= navDots.indexOf(current) ? 'right' : 'left';
}

export function resolveLoadingTab(expandTab: ExpandTab): ExpandLoadingTab {
  return expandTab === 'hover' ? HOVER_LOADING_TAB : expandTab;
}
