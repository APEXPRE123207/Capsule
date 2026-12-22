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

const FUNCTION_OPEN_PATTERN = /[a-z]+\(/gi;

export function readFunctionOpenToken(formula: string, start: number): string | null {
  const match = formula.slice(start).match(/^[a-z]+\(/i);
  return match?.[0] ?? null;
}

export function snapFormulaCursor(
  formula: string,
  requestedPosition: number,
  previousPosition: number,
): number {
  const position = Math.max(0, Math.min(requestedPosition, formula.length));

  const match = Array.from(formula.matchAll(FUNCTION_OPEN_PATTERN))
    .find((m) => position > m.index && position < m.index + m[0].length);

  if (match) {
    return position < previousPosition ? match.index : match.index + match[0].length;
  }

  return position;
}