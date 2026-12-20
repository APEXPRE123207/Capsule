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
 * @file MaxExpandContent.tsx
       
 */

import { lazy, Suspense, type ReactElement } from 'react';
import { readCachedMaxExpandPerformanceModeEnabled } from './components/setting/utils/performanceSettings';
import { usePerformanceMode } from './hooks/usePerformanceMode';
import { useEagerContentLoader } from './hooks/useEagerContentLoader';
import { renderEagerLoadingTab } from './utils/renderEagerLoadingTab';
import { MaxExpandContentLazy } from './MaxExpandContentLazy';
import { MaxExpandContentShell } from './MaxExpandContentShell';
import { loadMaxExpandContentEager, preloadMaxExpandContentEager } from './maxExpandContentEagerLoader';

const MaxExpandContentEager = lazy(loadMaxExpandContentEager);
if (!readCachedMaxExpandPerformanceModeEnabled()) {
  preloadMaxExpandContentEager();
}

export function MaxExpandContent(): ReactElement {
  const performanceModeEnabled = usePerformanceMode();
  const loadedEagerContent = useEagerContentLoader(performanceModeEnabled);

  if (performanceModeEnabled) return <MaxExpandContentLazy />;
  if (loadedEagerContent) {
    const LoadedEagerContent = loadedEagerContent;
    return <LoadedEagerContent />;
  }
  return (
    <Suspense fallback={<MaxExpandContentShell renderActiveTab={renderEagerLoadingTab} />}>
      <MaxExpandContentEager />
    </Suspense>
  );
}
