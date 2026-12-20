




import { expect, it } from 'vitest';
import { findRealRoots } from '../numericRoots';
import { compileNumericFormula } from '../calculatorUtils';
it('finds crossing, repeated and endpoint roots', () => {
  expect(findRealRoots(compileNumericFormula('x^2-4'), -3, 3).roots).toEqual([-2, 2]);
  expect(findRealRoots(compileNumericFormula('(x-0.37)^2'), -1, 1).roots[0]).toBeCloseTo(.37, 7);
  expect(findRealRoots(compileNumericFormula('x'), 0, 2).roots).toEqual([0]);
});
it('rejects poles, detects identical curves and validates the interval', () => {
  expect(findRealRoots(compileNumericFormula('1/x'), -1, 1).roots).toEqual([]);
  expect(findRealRoots(compileNumericFormula('x^2+1'), -1, 1).roots).toEqual([]);
  expect(findRealRoots(() => 0, -1, 1).identicallyZero).toBe(true);
  expect(() => findRealRoots(() => 1, 1, -1)).toThrow();
});
