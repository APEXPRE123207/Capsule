




import { expect, it } from 'vitest';
import { calculateMatrix, parseMatrix } from '../matrixUtils';
const a = [[1, 2], [3, 4]];
it('parses matrices and performs elementwise, product, transpose and scale operations', () => {
  expect(parseMatrix('1/2 2;3 4')).toEqual([[.5, 2], [3, 4]]); expect(parseMatrix('[[1,2],[3,4]]')).toEqual(a);
  expect(calculateMatrix('add', a, a)).toEqual([[2, 4], [6, 8]]);
  expect(calculateMatrix('subtract', a, a)).toEqual([[0, 0], [0, 0]]);
  expect(calculateMatrix('multiply', a, a)).toEqual([[7, 10], [15, 22]]);
  expect(calculateMatrix('transpose', a)).toEqual([[1, 3], [2, 4]]);
  expect(calculateMatrix('scale', a, undefined, 2)).toEqual([[2, 4], [6, 8]]);
  expect(a).toEqual([[1, 2], [3, 4]]);
});
it('computes determinant, inverse, rank and solves multiple right hand sides', () => {
  expect(calculateMatrix('determinant', a)).toBeCloseTo(-2);
  const inverse = calculateMatrix('inverse', a) as number[][]; expect(inverse[0][0]).toBeCloseTo(-2); expect(inverse[1][1]).toBeCloseTo(-.5);
  const identity = calculateMatrix('multiply', a, inverse) as number[][]; expect(identity[0][0]).toBeCloseTo(1); expect(identity[0][1]).toBeCloseTo(0);
  expect(calculateMatrix('rank', [[1, 2, 3], [2, 4, 6]])).toBe(1);
  const solution = calculateMatrix('solve', [[2, 1], [1, 3]], [[1], [2]]) as number[][]; expect(solution[0][0]).toBeCloseTo(.2); expect(solution[1][0]).toBeCloseTo(.6);
  expect(calculateMatrix('determinant', [[1e100, 0], [0, 1e-100]])).toBeCloseTo(1);
});
it('rejects singular, ragged, nonfinite and incompatible matrices', () => {
  expect(() => calculateMatrix('inverse', [[1, 2], [2, 4]])).toThrow('Singular');
  expect(() => calculateMatrix('multiply', a, [[1, 2, 3]])).toThrow('dimensions');
  expect(() => parseMatrix('1 2\n3')).toThrow(); expect(() => parseMatrix('Infinity')).toThrow();
  expect(() => parseMatrix('[[1,null],[2,3]]')).toThrow();
});
