

/**
 * @file historyUtils.ts
       
 */

import type { CalcAngleUnit, FormulaDocument } from '../types/calculatorTypes';
import { serializeFormulaDocument } from './formulaDocumentUtils';
import { CONVERSION_UNITS, type UnitCategory } from './unitConversionUtils';
import type { MatrixOperation } from './matrixUtils';

export type CalculatorHistoryInput = { formula: string; result: string } & (
  | { mode: 'arithmetic' | 'scientific' | 'coordinate'; angleUnit: CalcAngleUnit; document: FormulaDocument; extra?: string }
  | { mode: 'unitConversion'; input: { category: UnitCategory; from: string; to: string; value: string } }
  | { mode: 'equation'; input: { equation: string; lower: string; upper: string; angleUnit: CalcAngleUnit } }
  | { mode: 'complex'; input: { formula: string } }
  | { mode: 'matrix'; input: { a: string; b: string; scalar: string; operation: MatrixOperation } }
);

export type CalculatorHistoryEntry = CalculatorHistoryInput & { id: string };

export type CalculatorHistoryFields<Mode extends 'unitConversion' | 'equation' | 'complex' | 'matrix'> = Extract<CalculatorHistoryInput, { mode: Mode }>['input'];

function boundedText(value: unknown, maximum = 5000): value is string {
  return typeof value === 'string' && value.length <= maximum;
}

function validDocument(value: unknown, depth = 0): value is FormulaDocument {
  if (!value || typeof value !== 'object' || depth > 20) return false;
  const segments = (value as FormulaDocument).segments;
  return Array.isArray(segments) && segments.length > 0 && segments.length <= 1000 && segments.every((segment) => {
    if (!segment || typeof segment !== 'object') return false;
    if (segment.type === 'text') return boundedText(segment.value);
    if (segment.type !== 'structure' || !segment.value || typeof segment.value.id !== 'string') return false;
    if (!['logn', 'fraction', 'sum', 'integral', 'derivative', 'sqrt', 'root'].includes(segment.value.kind)) return false;
    return segment.value.slots && Object.values(segment.value.slots).every((slot) => validDocument(slot, depth + 1));
  });
}

export function readCalculatorHistory(value: unknown): CalculatorHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: CalculatorHistoryEntry[] = [];
  value.some((entry) => {
    if (!entry || typeof entry !== 'object' || !boundedText(entry.id, 200) || !boundedText(entry.formula, 20000) || !boundedText(entry.result, 200000) || !entry.result.trim()) return false;
    const mode = entry.mode ?? 'arithmetic';
    if (['arithmetic', 'scientific', 'coordinate'].includes(mode)) {
      if (!['degree', 'radian'].includes(entry.angleUnit) || !validDocument(entry.document) || (entry.extra !== undefined && !boundedText(entry.extra))) return false;
      if (mode !== 'coordinate' && !Number.isFinite(Number(entry.result))) return false;
      try { if (serializeFormulaDocument(entry.document) !== entry.formula) return false; } catch { return false; }
    } else {
      const input = entry.input;
      if (!input || typeof input !== 'object') return false;
      if (mode === 'unitConversion') {
        if (!boundedText(input.value) || !Number.isFinite(Number(input.value)) || !input.value.trim()) return false;
        if (![input.from, input.to].every((id) => CONVERSION_UNITS.some((unit) => unit.id === id && unit.category === input.category))) return false;
      } else if (mode === 'equation') {
        if (![input.equation, input.lower, input.upper].every((text) => boundedText(text)) || !['degree', 'radian'].includes(input.angleUnit)) return false;
      } else if (mode === 'complex') {
        if (!boundedText(input.formula)) return false;
      } else if (mode === 'matrix') {
        if (![input.a, input.b].every((text) => boundedText(text, 10000)) || !boundedText(input.scalar) || !['add', 'subtract', 'multiply', 'scale', 'transpose', 'determinant', 'inverse', 'rank', 'solve'].includes(input.operation)) return false;
      } else return false;
    }
    entries.push({ ...entry, mode } as CalculatorHistoryEntry);
    return entries.length === 100;
  });
  return entries;
}

export function mergeCalculatorHistory(recent: CalculatorHistoryEntry[], stored: CalculatorHistoryEntry[]): CalculatorHistoryEntry[] {
  const seen = new Set<string>();
  return [...recent, ...stored].filter((entry) => {
    const key = JSON.stringify([entry.mode, entry.formula, entry.result, 'angleUnit' in entry ? entry.angleUnit : entry.input, 'extra' in entry ? entry.extra : undefined]);
    if (seen.has(key)) return false;
    seen.add(key); return true;
  }).slice(0, 100);
}
