

import useIslandStore from '../../../../store/isLandStore';
import { usePerformanceMode } from '../../maxExpand/hooks/usePerformanceMode';
import { resolveLoadingTab } from '../utils/expandUtils';
import type { UseExpandedTransitionLoadingReturn } from '../types/expandTypes';

export function useExpandedTransitionLoading(): UseExpandedTransitionLoadingReturn {
  const expandTab = useIslandStore((store) => store.expandTab);
  const performanceModeEnabled = usePerformanceMode();
  return { performanceModeEnabled, activeTab: resolveLoadingTab(expandTab) };
}
