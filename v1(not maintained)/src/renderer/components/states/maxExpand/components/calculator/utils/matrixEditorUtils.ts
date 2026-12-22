

import { evaluateFormula } from './calculatorUtils';
import { parseMatrix, type Matrix } from './matrixUtils';
export type MatrixDraft = string[][];

function validate(draft: MatrixDraft): void {
  if (!Array.isArray(draft) || draft.length < 1 || draft.length > 6 || !Array.isArray(draft[0]) || draft[0].length < 1 || draft[0].length > 6
    || !draft.every((row) => Array.isArray(row) && row.length === draft[0].length && row.every((value) => typeof value === 'string'))
    || draft.flat().reduce((count, cell) => count + cell.length, 0) > 5000) throw new Error('Invalid matrix');
}

export function readMatrixDraft(text: string): MatrixDraft {
  if (text.length > (text.trim().startsWith('[') ? 10000 : 5000) || !text.trim()) throw new Error('Invalid matrix');
  let draft: MatrixDraft;
  if (text.trim().startsWith('[')) {
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error('Invalid matrix');
    draft = parsed.map((row: unknown) => {
      if (!Array.isArray(row)) throw new Error('Invalid matrix');
      return row.map((cell: unknown) => {
        if (typeof cell !== 'number' && typeof cell !== 'string') throw new Error('Invalid matrix');
        return String(cell);
      });
    });
  } else {
    draft = text.trim().split(/[;\n]/).filter((line) => line.trim()).map((line) => line.trim().split(/[,\s]+/));
  }
  validate(draft); evaluateMatrixDraft(draft); return draft;
}

export function evaluateMatrixDraft(draft: MatrixDraft): Matrix {
  validate(draft);
  const matrix = draft.map((row) => row.map((cell) => {
    if (!cell.trim()) throw new Error('Invalid matrix');
    return evaluateFormula(cell);
  }));
  return parseMatrix(JSON.stringify(matrix));
}

export function resizeMatrixDraft(draft: MatrixDraft, rows: number, columns: number): MatrixDraft {
  if (![rows, columns].every((value) => Number.isInteger(value) && value >= 1 && value <= 6)) throw new Error('Matrix dimensions');
  return Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) => draft[row]?.[column] ?? '0'));
}

export function serializeMatrixDraft(draft: MatrixDraft): string {
  validate(draft); return JSON.stringify(draft);
}
