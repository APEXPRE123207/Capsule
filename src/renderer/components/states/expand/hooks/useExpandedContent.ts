

/**
 * @file useExpandedContent.ts
       
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../store/slices';
import { useIslandContentActive } from '../../../hooks/islandContentActivity';
import { getStartupMode, getStartupModeReady, isStartupModeResolved } from '../../maxExpand/config/shellConstants';
import { useAppMode } from '../../maxExpand/hooks/useAppMode';
import { FALLBACK_MAX_EXPAND_TAB } from '../config/expandConfig';
import { buildNavDots, getVisibleExpandTabs, resolveSlideDirection } from '../utils/expandUtils';
import { useExpandNavLayout } from './useExpandNavLayout';
import { useExpandTabAnimation } from './useExpandTabAnimation';
import { useExpandWheelNav } from './useExpandWheelNav';
import type { MaxExpandTab } from '../../../../store/types';
import type {
  ExpandSlideDirection,
  ExpandStartupMode,
  NavDotId,
  UseExpandedContentReturn,
} from '../types/expandTypes';

export function useExpandedContent(): UseExpandedContentReturn {
  const active = useIslandContentActive();
  const { expandTab, setExpandTab, setHover, setMaxExpand, maxExpandTab, setMaxExpandTab, showMaxExpandLauncher } = useIslandStore(useShallow((state) => ({
    expandTab: state.expandTab,
    setExpandTab: state.setExpandTab,
    setHover: state.setHover,
    setMaxExpand: state.setMaxExpand,
    maxExpandTab: state.maxExpandTab,
    setMaxExpandTab: state.setMaxExpandTab,
    showMaxExpandLauncher: state.showMaxExpandLauncher,
  })));
  const contentRef = useRef<HTMLDivElement>(null);
  const expandTabRef = useRef(expandTab);
  expandTabRef.current = expandTab;

  const [slideDir, setSlideDir] = useState<ExpandSlideDirection>(null);
  const [startupMode, setStartupMode] = useState<ExpandStartupMode>(isStartupModeResolved() ? getStartupMode() : 'integrated');

  const { navLayoutConfig, maxExpandNavLayoutConfig, preloadEagerWhenPerformanceModeDisabled } = useExpandNavLayout();
  const tabAnimation = useExpandTabAnimation();
  const { appModeEnabled, appModeLoaded } = useAppMode();

  const firstVisibleMaxExpandTab = maxExpandNavLayoutConfig.find((item) => item.visible)?.id as MaxExpandTab | undefined;
  const hasAvailableMaxExpandTab = appModeLoaded && (
    appModeEnabled || startupMode !== 'standalone' || firstVisibleMaxExpandTab !== undefined
  );

  useEffect(() => {
    let cancelled = false;
    getStartupModeReady().then(() => {
      if (!cancelled) setStartupMode(getStartupMode());
    });
    return () => { cancelled = true; };
  }, []);

  const navDots: NavDotId[] = useMemo(
    () => buildNavDots(navLayoutConfig, hasAvailableMaxExpandTab),
    [hasAvailableMaxExpandTab, navLayoutConfig],
  );

  const navDotsRef = useRef(navDots);
  navDotsRef.current = navDots;

  const handleSetMaxExpand = useCallback((): void => {
    if (!active || !hasAvailableMaxExpandTab) return;
    if (appModeEnabled) {
      showMaxExpandLauncher();
      preloadEagerWhenPerformanceModeDisabled();
      setMaxExpand();
      return;
    }
    const targetMaxExpandTab = firstVisibleMaxExpandTab ?? FALLBACK_MAX_EXPAND_TAB;
    if (!targetMaxExpandTab) return;
    if (maxExpandTab !== targetMaxExpandTab) {
      setMaxExpandTab(targetMaxExpandTab);
    }
    preloadEagerWhenPerformanceModeDisabled();
    setMaxExpand();
  }, [active, appModeEnabled, showMaxExpandLauncher, firstVisibleMaxExpandTab, hasAvailableMaxExpandTab, maxExpandTab, preloadEagerWhenPerformanceModeDisabled, setMaxExpand, setMaxExpandTab]);

  const wasActiveRef = useRef(false);
  useEffect(() => {
    const justEntered = active && !wasActiveRef.current;
    wasActiveRef.current = active;
    if (!active) return;
    const visibleExpandTabs = getVisibleExpandTabs(navDots);
    if (visibleExpandTabs.length === 0) return;
    if (justEntered) {
      setSlideDir(null);
      if (expandTab !== visibleExpandTabs[0]) {
        setExpandTab(visibleExpandTabs[0]);
      }
      return;
    }
    const isVisible = navDots.includes(expandTab);
    if (!isVisible) {
      setExpandTab(visibleExpandTabs[0]);
    }
  }, [active, navDots, expandTab, setExpandTab]);

  useExpandWheelNav({
    contentRef,
    expandTabRef,
    navDotsRef,
    setExpandTab,
    setHover,
    handleSetMaxExpand,
    setSlideDir,
  });

  const handleNavDotClick = (tab: NavDotId): void => {
    if (!active) return;
    if (tab === 'hover') { setHover(); }
    else if (tab === 'maxExpand') { handleSetMaxExpand(); }
    else {
      setSlideDir(resolveSlideDirection(navDotsRef.current, expandTabRef.current, tab));
      setExpandTab(tab);
    }
  };

  return { expandTab, contentRef, slideDir, tabAnimation, navDots, handleNavDotClick };
}
