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

import type { FormulaCursor, FormulaPathStep } from '../types/calculatorTypes';
import type { FormulaKatexAnchor } from './formulaKatexCompiler';

export interface FormulaKatexRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FormulaKatexCaret {
  left: number;
  top: number;
  height: number;
}

function samePath(left: FormulaPathStep[], right: FormulaPathStep[]): boolean {
  return left.length === right.length
    && left.every((step, index) => step.segmentIndex === right[index].segmentIndex && step.slot === right[index].slot);
}

function sameCursor(left: FormulaCursor, right: FormulaCursor): boolean {
  return left.segmentIndex === right.segmentIndex
    && left.offset === right.offset
    && samePath(left.path, right.path);
}

function cursorInAnchor(cursor: FormulaCursor, anchor: FormulaKatexAnchor): boolean {
  if (!samePath(cursor.path, anchor.start.path) || !samePath(cursor.path, anchor.end.path)) return false;
  if (cursor.segmentIndex !== anchor.start.segmentIndex || cursor.segmentIndex !== anchor.end.segmentIndex) return false;
  return cursor.offset >= anchor.start.offset && cursor.offset <= anchor.end.offset;
}

export function getFormulaKatexCaret(
  cursor: FormulaCursor,
  anchors: ReadonlyArray<{ anchor: FormulaKatexAnchor; rect: FormulaKatexRect }>,
): FormulaKatexCaret | null {
  const match = anchors.find(({ anchor }) => cursorInAnchor(cursor, anchor));
  if (!match) return null;
  const { anchor, rect } = match;
  const atEnd = sameCursor(cursor, anchor.end);
  return {
    left: rect.left + (atEnd ? rect.width : 0),
    top: rect.top,
    height: Math.max(rect.height, 1),
  };
}

export function getFormulaKatexCursorAtPoint(
  point: { x: number; y: number },
  anchors: ReadonlyArray<{ anchor: FormulaKatexAnchor; rect: FormulaKatexRect }>,
): FormulaCursor | null {
  const containing = anchors.find(({ rect }) => (
    point.x >= rect.left && point.x <= rect.left + rect.width
    && point.y >= rect.top && point.y <= rect.top + rect.height
  ));
  if (!containing) return null;
  const { anchor, rect } = containing;
  const midpoint = rect.left + rect.width / 2;
  return point.x < midpoint ? anchor.start : anchor.end;
}