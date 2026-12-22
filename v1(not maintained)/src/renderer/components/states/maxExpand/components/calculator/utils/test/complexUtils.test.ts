




import { expect, it } from 'vitest';
import { evaluateComplexFormula, formatComplex } from '../complexUtils';
it.each([['(1+2i)*(3-4i)', 11, 2], ['i^2', -1, 0], ['(1+i)^2', 0, 2], ['sqrt(-1)', 0, 1], ['1/i', 0, -1], ['conj(2+3i)', 2, -3], ['abs(3+4i)', 5, 0], ['ln(-1)', 0, Math.PI], ['re(3+2i)', 3, 0]])('evaluates %s', (formula, re, im) => {
  const result = evaluateComplexFormula(String(formula)); expect(result.re).toBeCloseTo(Number(re)); expect(result.im).toBeCloseTo(Number(im));
});
it('formats signs and checks zero division and logarithm domain', () => {
  expect(formatComplex({ re: 11, im: 2 })).toBe('11 + 2i'); expect(formatComplex({ re: 0, im: -1 })).toBe('-i');
  expect(() => evaluateComplexFormula('1/0')).toThrow(); expect(() => evaluateComplexFormula('ln(0)')).toThrow();
  expect(evaluateComplexFormula('(1e308+1e308i)/(1e308+1e308i)')).toEqual({ re: 1, im: 0 });
});
