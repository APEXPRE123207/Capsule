/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 *     /eIsland
      
 * Copyright (C) 2026 pyisland.com
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */

export const ISLAND_SCALE_STORE_KEY = 'island-scale';
export const ISLAND_SCALE_MIN = 50;
export const ISLAND_SCALE_MAX = 150;
export const ISLAND_SCALE_DEFAULT = 100;

export function normalizeIslandScale(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(ISLAND_SCALE_MIN, Math.min(ISLAND_SCALE_MAX, Math.round(value)))
    : ISLAND_SCALE_DEFAULT;
}
