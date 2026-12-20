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
 * @file DynamicIslandMain.tsx
       
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/index.css';
import useIslandStore from '../store/slices';
import { hydrateWeatherLocationConfigFromStore } from '../store/utils/storage';
import { initTheme } from '../utils/theme';
import { initFonts } from '../utils/font';
import { bootstrapAuthSession, refreshAuthSession } from '../utils/authSession';
import i18n from '../i18n';
import DynamicIsland from './DynamicIsland';

function applyIslandOpacity(opacity: number): void {
  const safe = Math.max(10, Math.min(100, Math.round(opacity)));
  document.documentElement.style.setProperty('--island-opacity', String(safe));
}

const root = document.getElementById('root');
if (!root) {
  throw new Error(`[Renderer] ${i18n.t('common.errors.rootMountNotFound', { defaultValue: '#root mount node not found' })}`);
}
const rootEl = root;

async function bootstrap(): Promise<void> {
  await initTheme();
  await initFonts();
  const token = await bootstrapAuthSession();
  await hydrateWeatherLocationConfigFromStore();

  window.api?.islandOpacityGet?.().then((val) => {
    applyIslandOpacity(typeof val === 'number' ? val : 100);
  }).catch(() => {
    applyIslandOpacity(100);
  });

  useIslandStore.getState().fetchWeatherData();

  createRoot(rootEl).render(
    <StrictMode>
      <DynamicIsland />
    </StrictMode>
  );

  // eslint-disable-next-line promise/prefer-await-to-then
  refreshAuthSession(token).catch(console.error);
}

void bootstrap();
