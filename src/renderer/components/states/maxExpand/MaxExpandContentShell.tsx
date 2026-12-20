

/**
 * @file MaxExpandContentShell.tsx
       
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { useIslandContentActive } from '../../hooks/islandContentActivity';
import useIslandStore from '../../../store/slices';
import type { MaxExpandTab } from '../../../store/types';
import {
  getStartupMode,
  getStartupModeReady,
  isStartupModeResolved,
  type NavDotId,
} from './config/shellConstants';
import { useNavLayout } from './hooks/useNavLayout';
import { useAppMode } from './hooks/useAppMode';
import { MaxExpandAppNavigation } from './components/app';
import { useTabAnimation } from './hooks/useTabAnimation';
import { useContentReady } from './hooks/useContentReady';
import { shouldIgnoreWheelEvent } from './hooks/useWheelNavigation';
import { getDefaultNavLabel } from './utils/getNavLabel';
import { getAdjacentNavDotId } from './utils/tabNavigation';
import { createWheelStepper, type WheelStepper } from '../../../utils/wheelStep';
import MaxExpandLoading from './maxExpandLoading';
import '../../../styles/settings/settings.css';
import '../../../styles/settings/modules/settings-maxexpand-app-mode.css';

export interface MaxExpandContentShellProps {
  renderActiveTab: (activeTab: MaxExpandTab, loadingFallback: React.ReactElement, contentReady: boolean) => React.ReactElement | null;
  deferContent?: boolean;
  performanceModeEnabled?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return target.isContentEditable || tagName === 'input' || tagName === 'textarea' || tagName === 'select';
}

export function MaxExpandContentShell({ renderActiveTab, deferContent = true, performanceModeEnabled = false }: MaxExpandContentShellProps): React.ReactElement {
  const { t } = useTranslation();
  const { setExpanded, maxExpandTab: activeTab, setMaxExpandTab: setActiveTab, maxExpandLauncherVisible, showMaxExpandLauncher } = useIslandStore(useShallow((store) => ({
    setExpanded: store.setExpanded,
    maxExpandTab: store.maxExpandTab,
    setMaxExpandTab: store.setMaxExpandTab,
    maxExpandLauncherVisible: store.maxExpandLauncherVisible,
    showMaxExpandLauncher: store.showMaxExpandLauncher,
  })));
  const contentActive = useIslandContentActive();
  const contentRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const wheelStepperRef = useRef<WheelStepper | null>(null);
  if (!wheelStepperRef.current) {
    wheelStepperRef.current = createWheelStepper({ threshold: 65, cooldownMs: 260, gestureIdleMs: 140 });
  }

  const [slideDir, setSlideDir] = useState<'left' | 'right'>('right');
  const [startupMode, setStartupMode] = useState<'integrated' | 'standalone'>(isStartupModeResolved() ? getStartupMode() : 'integrated');
  const { appModeEnabled, appModeLoaded } = useAppMode();
  const { navLayoutConfig, navLayoutLoaded } = useNavLayout(appModeLoaded && !appModeEnabled);
  const tabAnimation = useTabAnimation();
  const contentReady = useContentReady(deferContent);

  useEffect(() => {
    let cancelled = false;
    getStartupModeReady().then(() => {
      if (!cancelled) setStartupMode(getStartupMode());
    });
    return () => { cancelled = true; };
  }, []);

  const NAV_DOTS: NavDotId[] = useMemo(() => {
    if (appModeEnabled) return [];
    const visibleTabs = navLayoutConfig
      .filter((item: { visible: boolean }) => item.visible)
      .map((item: { id: string }) => item.id as NavDotId);
    return startupMode === 'standalone'
      ? ['expanded' as NavDotId, ...visibleTabs]
      : ['expanded' as NavDotId, ...visibleTabs, 'settings' as NavDotId];
  }, [appModeEnabled, navLayoutConfig, startupMode]);
  const navDotsRef = useRef(NAV_DOTS);
  navDotsRef.current = NAV_DOTS;

  useEffect(() => {

    if (!appModeLoaded || appModeEnabled || !navLayoutLoaded || !contentActive) return;

    if (startupMode === 'standalone' && navLayoutLoaded && NAV_DOTS.length === 1) {
      setExpanded();
      return;
    }

    const isVisible = NAV_DOTS.includes(activeTab);
    if (!isVisible && NAV_DOTS.length > 1) {
      setActiveTab(NAV_DOTS[1] as MaxExpandTab);
    }
  }, [NAV_DOTS, activeTab, appModeEnabled, appModeLoaded, navLayoutLoaded, setActiveTab, setExpanded, startupMode, contentActive]);

  const filteredNavDots = useMemo(() => {
    const getNavLabel = (id: NavDotId): string => t(`maxExpand.nav.${id}`, {
      defaultValue: getDefaultNavLabel(id),
    });
    return NAV_DOTS.map((id) => ({ id, label: getNavLabel(id) }));
  }, [t, NAV_DOTS]);
  const filteredNavDotsRef = useRef(filteredNavDots);
  filteredNavDotsRef.current = filteredNavDots;

  const navigateTab = useCallback((id: NavDotId): void => {
    if (id === 'expanded') { setExpanded(); return; }
    const dots = navDotsRef.current;
    const curIdx = dots.indexOf(activeTabRef.current);
    const nextIdx = dots.indexOf(id as NavDotId);
    setSlideDir(nextIdx >= curIdx ? 'right' : 'left');
    setActiveTab(id);
  }, [setExpanded, setActiveTab]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || !contentActive || !appModeLoaded || appModeEnabled || !navLayoutLoaded) return;

    const handleWheel = (e: WheelEvent): void => {
      const target = e.target as HTMLElement;
      if (shouldIgnoreWheelEvent(target)) return;
      e.preventDefault();
      const step = wheelStepperRef.current?.consume(e) ?? 0;
      if (step === 0) return;

      const dots = filteredNavDotsRef.current;
      if (dots.length <= 1) return;
      const cur = activeTabRef.current;
      const currentIndex = dots.findIndex(d => d.id === cur);
      if (currentIndex < 0) return;
      const nextId: NavDotId = dots[(currentIndex + step + dots.length) % dots.length].id;
      navigateTab(nextId);
    };

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab' || e.repeat || e.defaultPrevented) return;
      if (isEditableTarget(e.target)) return;

      const tabIds = filteredNavDotsRef.current
        .map((dot) => dot.id)
        .filter((id): id is MaxExpandTab => id !== 'expanded');
      const nextId = getAdjacentNavDotId(tabIds, activeTabRef.current, e.shiftKey ? -1 : 1);
      if (nextId === null) return;

      e.preventDefault();
      navigateTab(nextId);
    };

    window.addEventListener('keydown', handleKeyDown);
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigateTab, contentActive, appModeEnabled, appModeLoaded, navLayoutLoaded]);

  const handleNavClick = (id: NavDotId): void => {
    navigateTab(id);
  };

  const launcherVisible = appModeEnabled && maxExpandLauncherVisible;

  const loadingFallback = (
    <MaxExpandLoading activeTab={activeTab} performanceModeEnabled={performanceModeEnabled} launcherVisible={launcherVisible} />
  );

  let content: React.ReactElement | null = loadingFallback;
  if (appModeLoaded) {
    content = launcherVisible ? null : renderActiveTab(activeTab, loadingFallback, contentReady);
  }

  return (
    <div className={`settings-content${appModeEnabled ? ' max-expand-app-mode' : ''}${launcherVisible ? ' max-expand-app-mode-launcher' : ''}`} ref={contentRef}>
      <div className="max-expand-tab-content" onClick={(e) => e.stopPropagation()}>
        {appModeLoaded && appModeEnabled ? (
          <MaxExpandAppNavigation activeTab={activeTab} launcherVisible={launcherVisible}
            animationEnabled={tabAnimation} contentActive={contentActive}
            onSelectApp={setActiveTab} onBackToExpanded={setExpanded} onBackToLauncher={showMaxExpandLauncher}
          >
            {content}
          </MaxExpandAppNavigation>
        ) : (
          <div className={`max-expand-tab-transition${tabAnimation ? ` max-expand-tab-slide-${slideDir}` : ''}`} key={activeTab}>
            {content}
          </div>
        )}
      </div>

      {!appModeEnabled && (
        <div className="settings-nav-dots" onClick={(e) => e.stopPropagation()} style={appModeLoaded && navLayoutLoaded ? undefined : { visibility: 'hidden' }}>
          {filteredNavDots.map(({ id, label }) => (
            <button
              key={id}
              className={`settings-nav-dot ${activeTab === id ? 'active' : ''}`}
              onClick={() => handleNavClick(id)}
              title={label}
              aria-label={t('maxExpand.nav.switchTo', { defaultValue: 'Switch to {{label}}', label })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
