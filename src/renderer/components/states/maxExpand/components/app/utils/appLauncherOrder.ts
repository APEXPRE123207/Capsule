/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 *     /eIsland
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](    )
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */

import { MAX_EXPAND_APP_TABS } from '../config/appLauncherConfig';
import { normalizeMaxExpandNavLayoutConfig } from '../../setting/utils/settingsConfig';
import type { MaxExpandTab } from '../../../../../../store/types';
import type { MaxExpandNavLayoutConfig } from '../../setting/utils/settingsConfig';

export function getAppLauncherTabs(layout: MaxExpandNavLayoutConfig): MaxExpandTab[] {
  const normalized = normalizeMaxExpandNavLayoutConfig(layout);
  const ids = normalized.map((item) => item.id);
  return [
    ...normalized.filter((item) => item.visible).map((item) => item.id)
      .filter((id): id is MaxExpandTab => MAX_EXPAND_APP_TABS.includes(id as MaxExpandTab)),
    ...MAX_EXPAND_APP_TABS.filter((tab) => !ids.includes(tab)),
  ];
}

export function reorderAppLauncherLayout(
  layout: MaxExpandNavLayoutConfig,
  source: MaxExpandTab,
  target: MaxExpandTab,
): MaxExpandNavLayoutConfig {
  if (source === target || source === 'settings' || target === 'settings') return layout;
  const updated = normalizeMaxExpandNavLayoutConfig(layout);
  const sourceIndex = updated.findIndex((item) => item.id === source);
  const targetIndex = updated.findIndex((item) => item.id === target);
  if (sourceIndex < 0 || targetIndex < 0) return layout;
  const [moved] = updated.splice(sourceIndex, 1);
  updated.splice(targetIndex, 0, moved);
  return updated;
}

export function hideAppLauncherLayout(layout: MaxExpandNavLayoutConfig, tab: MaxExpandTab): MaxExpandNavLayoutConfig {
  if (tab === 'settings') return layout;
  const normalized = normalizeMaxExpandNavLayoutConfig(layout);
  const item = normalized.find((entry) => entry.id === tab);
  if (!item?.visible) return layout;
  return normalized.map((entry) => entry.id === tab ? { ...entry, visible: false } : entry);
}
