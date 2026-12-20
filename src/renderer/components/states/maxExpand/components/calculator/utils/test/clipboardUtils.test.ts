



import { expect, it } from 'vitest';
import { normalizePastedFormula } from '../clipboardUtils';
import { evaluateFormula } from '../calculatorUtils';
it('normalizes copied mathematical symbols and preserves evaluator semantics', () => {
  expect(normalizePastedFormula(' y = √(16) − 2² ')).toBe('sqrt(16)-2^2');
  expect(evaluateFormula(normalizePastedFormula('2 * 3 / 2'))).toBe(3);
  expect(evaluateFormula(normalizePastedFormula('sin(pi / 2)'))).toBeCloseTo(1);
  expect(normalizePastedFormula('asin(0.5)')).toBe('arcsin(0.5)');
});
it('bounds clipboard input and treats empty content as empty', () => {
  expect(normalizePastedFormula(' ')).toBe('');
  expect(() => normalizePastedFormula('1'.repeat(5001))).toThrow();
});
