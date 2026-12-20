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
 * @file DynamicIsland.tsx
       
 */

import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../store/isLandStore';
import { DynamicIslandBackground } from './components/DynamicIslandBackground';
import { DynamicIslandStateContent } from './components/DynamicIslandStateContent';
import IslandContentTransition from './components/islandContentTransition';
import MaxExpandTransitionLoading from './states/maxExpand/maxExpandTransitionLoading';
import { ExpandedTransitionLoading } from './states/expand';
import { usePerformanceMode } from './states/maxExpand/hooks/usePerformanceMode';
import { useDynamicIslandCoordinator } from './hooks/useDynamicIslandCoordinator';
import { useAudioReactiveCss, useMusicLightSettings } from './hooks/useMusicLights';
import { IslandBorderVisualizer } from './components/IslandBorderVisualizer';
import selectDynamicIslandState from './utils/selectDynamicIslandState';

export type { IslandState } from './hooks/useDynamicIslandShell';
export { AI_CHAT_CLIPBOARD_URL_EVENT, getStateClassName, STATE_CONFIGS } from './config/dynamicIslandConfig';

function DynamicIsland(): JSX.Element {
  const { t, i18n } = useTranslation();
  const store = useIslandStore(useShallow(selectDynamicIslandState));
  const performanceModeEnabled = usePerformanceMode();
  const musicLights = useMusicLightSettings();
  const reactiveActive = Boolean(
    store.isMusicPlaying
    && store.isPlaying
    && musicLights.effectMode !== 'off',
  );
  useAudioReactiveCss(reactiveActive);
  const {
    state,
    weather,
    timerData,
    notification,
    pomodoroRunning,
    pomodoroRemaining,
  } = store;

  const {
    handleIslandClick,
    shellClassName,
    shellStyle,
    bgMedia,
    bgVideoElementRef,
    bgVideoHwDecode,
    bgVideoMuted,
    bgVideoVolume,
    bgVideoFit,
    handleVideoLoadedMetadata,
    handleVideoCanPlay,
  } = useDynamicIslandCoordinator({
    store,
    t,
    language: i18n.resolvedLanguage,
  });

  let loadingFallback: JSX.Element | null = null;
  if (state === 'maxExpand') loadingFallback = <MaxExpandTransitionLoading />;
  if (state === 'expanded') loadingFallback = <ExpandedTransitionLoading />;

  return (
    <div
      className={shellClassName}
      onClick={handleIslandClick}
      style={shellStyle}
    >
      <DynamicIslandBackground
        bgMedia={bgMedia}
        bgVideoElementRef={bgVideoElementRef}
        bgVideoHwDecode={bgVideoHwDecode}
        bgVideoMuted={bgVideoMuted}
        bgVideoVolume={bgVideoVolume}
        bgVideoFit={bgVideoFit}
        onVideoLoadedMetadata={handleVideoLoadedMetadata}
        onVideoCanPlay={handleVideoCanPlay}
      />
      <IslandBorderVisualizer
        active={Boolean(store.isMusicPlaying && musicLights.showBorderBars)}
        playing={Boolean(store.isPlaying)}
        colorMode={musicLights.colorMode}
        dominantColor={store.dominantColor}
      />
      <IslandContentTransition state={state}
        animationSpeed={store.animationSpeed}
        springAnimation={store.springAnimation}
        performanceModeEnabled={performanceModeEnabled}
        fallback={loadingFallback}
      >
        <DynamicIslandStateContent
          state={state}
          weather={weather}
          timerState={timerData?.state ?? 'idle'}
          remainingSeconds={timerData?.remainingSeconds ?? 0}
          pomodoroRunning={pomodoroRunning}
          pomodoroRemaining={pomodoroRemaining}
          notification={notification}
        />
      </IslandContentTransition>
    </div>
  );
}

export default DynamicIsland;
