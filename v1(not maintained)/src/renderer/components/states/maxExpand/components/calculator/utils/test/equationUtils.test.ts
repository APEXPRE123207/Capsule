




import { expect, it } from 'vitest';
import { solveEquation } from '../equationUtils';
import { evaluateFormula } from '../calculatorUtils';
it('solves linear and quadratic equations independently of numerical bounds', () => {
  expect(solveEquation('2x+1=5', -1, 1, 'degree').roots).toEqual([2]);
  expect(solveEquation('x^2=4', -1, 1, 'degree').roots).toEqual([-2, 2]);
  expect(solveEquation('-x^2+4=0', -10, 10, 'degree').roots).toEqual([-2, 2]);
  expect(solveEquation('x^2=0', -10, 10, 'degree').roots).toEqual([0]);
  expect(evaluateFormula('-2^2')).toBe(-4); expect(evaluateFormula('2^-3')).toBe(.125);
});
it('distinguishes no solutions and identities and searches transcendental equations', () => {
  expect(solveEquation('x^2+1=0', -10, 10, 'degree').status).toBe('none');
  expect(solveEquation('x=x', -10, 10, 'degree').status).toBe('infinite');
  expect(solveEquation('sin(x)=0.5', 0, 90, 'degree').roots[0]).toBeCloseTo(30, 7);
  expect(() => solveEquation('x=', -10, 10, 'degree')).toThrow();
});
