

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CalcAngleUnit, CalcMode, FormulaDocument } from '../types/calculatorTypes';
import { mergeCalculatorHistory, readCalculatorHistory, type CalculatorHistoryEntry, type CalculatorHistoryInput } from '../utils/historyUtils';
import { serializeFormulaDocument } from '../utils/formulaDocumentUtils';

const STORE_KEY = 'calculator-history';

export function useCalculatorHistory(document: FormulaDocument, result: string | null, angleUnit: CalcAngleUnit, mode: CalcMode, calculationSequence: number) {
  const [entries, setEntries] = useState<CalculatorHistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const lastCalculation = useRef<{ document: FormulaDocument; result: string; angleUnit: CalcAngleUnit; calculationSequence: number } | null>(null);
  const add = useCallback((input: CalculatorHistoryInput): void => {
    const entry = { ...input, id: crypto.randomUUID() };
    setEntries((previous) => mergeCalculatorHistory([entry], previous));
  }, []);
  useEffect(() => {
    let cancelled = false;
    const read = typeof window !== 'undefined' ? window.api?.storeRead?.(STORE_KEY) : undefined;
    Promise.resolve(read).then((stored) => {
      if (!cancelled) { setEntries((recent) => mergeCalculatorHistory(recent, readCalculatorHistory(stored))); setLoaded(true); }
    }).catch(() => { if (!cancelled) { setStorageError(true); setLoaded(true); } });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (result === null) { lastCalculation.current = null; return; }
    const previous = lastCalculation.current;
    if (previous?.document === document && previous.result === result && previous.angleUnit === angleUnit && previous.calculationSequence === calculationSequence) return;
    lastCalculation.current = { document, result, angleUnit, calculationSequence };
    if (!Number.isFinite(Number(result)) || (mode !== 'arithmetic' && mode !== 'scientific' && mode !== 'coordinate')) return;
    add({ mode, formula: serializeFormulaDocument(document), result, angleUnit, document });
  }, [document, result, angleUnit, mode, calculationSequence, add]);
  useEffect(() => {
    if (!loaded || typeof window === 'undefined' || !window.api?.storeWrite) return;
    window.api.storeWrite(STORE_KEY, entries).then((saved) => setStorageError(!saved)).catch(() => setStorageError(true));
  }, [entries, loaded]);
  return { entries, storageError, add, clear: () => setEntries([]), remove: (id: string) => setEntries((previous) => previous.filter((entry) => entry.id !== id)) };
}
