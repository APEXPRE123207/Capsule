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

import type { AppLauncherHoverOffset, AppLauncherPosition } from '../types/appLauncherTypes';

export function clampAppLauncherDragOffset(
  bounds: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>,
  viewport: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>,
  x: number,
  y: number,
): AppLauncherHoverOffset | null {
  const minX = viewport.left - bounds.left;
  const maxX = viewport.right - bounds.right;
  const minY = viewport.top - bounds.top;
  const maxY = viewport.bottom - bounds.bottom;
  if (minX > maxX || minY > maxY) return null;
  return { x: Math.max(minX, Math.min(maxX, x)), y: Math.max(minY, Math.min(maxY, y)) };
}

export function getAppLauncherInsertionIndex(positions: readonly AppLauncherPosition[], x: number, y: number): number {
  if (!positions.length || !Number.isFinite(x) || !Number.isFinite(y)) return -1;
  const rows: { y: number; indices: number[] }[] = [];
  positions.forEach((position, index) => {
    const lastRow = rows.at(-1);
    if (lastRow && Math.abs(lastRow.y - position.y) < 2) lastRow.indices.push(index);
    else rows.push({ y: position.y, indices: [index] });
  });
  const row = rows.find((candidate, index) => index === rows.length - 1 || y < (candidate.y + rows[index + 1].y) / 2);
  if (!row) return -1;
  return row.indices.find((index, column) => column === row.indices.length - 1
    || x < (positions[index].x + positions[row.indices[column + 1]].x) / 2) ?? -1;
}

export function getAppLauncherReorderOffsets(
  positions: readonly AppLauncherPosition[],
  sourceIndex: number,
  targetIndex: number,
): AppLauncherHoverOffset[] {
  return positions.map((position, index) => {
    if (!positions[sourceIndex] || !positions[targetIndex] || index === sourceIndex) return { x: 0, y: 0 };
    let slotIndex = index;
    if (sourceIndex < targetIndex && index > sourceIndex && index <= targetIndex) slotIndex--;
    if (sourceIndex > targetIndex && index >= targetIndex && index < sourceIndex) slotIndex++;
    const slot = positions[slotIndex];
    return { x: slot.x - position.x, y: slot.y - position.y };
  });
}
