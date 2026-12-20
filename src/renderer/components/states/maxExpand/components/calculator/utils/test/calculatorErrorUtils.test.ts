



import { expect, it } from 'vitest';
import { evaluateFormula } from '../calculatorUtils';
import { getCalculatorErrorCode } from '../calculatorErrorUtils';
it.each([
  ['1/0', 'divisionByZero'], ['frac(1,0)', 'divisionByZero'], ['sqrt(-1)', 'domain'], ['tan(90)', 'domain'],
  ['log(0)', 'domain'], ['arcsin(2)', 'domain'], ['2+', 'incomplete'], ['1@', 'syntax'], ['x+1', 'unboundVariable'], ['foo(1)', 'unknownFunction'], ['1e999', 'overflow'],
])('explains %s precisely', (formula, code) => {
  try { evaluateFormula(formula, 'degree'); throw new Error('Expected failure'); }
  catch (error) { expect(getCalculatorErrorCode(error)).toBe(code); }
});
