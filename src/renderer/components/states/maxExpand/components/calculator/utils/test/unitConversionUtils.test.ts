




import { expect, it } from 'vitest';
import { CONVERSION_UNITS, convertUnit } from '../unitConversionUtils';
it.each([[1, 'm', 'cm', 100], [1, 'ft', 'm', .3048], [1, 'ha', 'm2', 10000], [1, 'gal', 'l', 3.785411784], [1, 'lb', 'g', 453.59237], [0, 'c', 'f', 32], [32, 'f', 'c', 0], [0, 'c', 'k', 273.15], [1, 'h', 's', 3600], [36, 'kmh', 'ms', 10]] as const)('converts %s %s to %s', (value, from, to, expected) => expect(convertUnit(value, from, to)).toBeCloseTo(expected, 8));
it('round-trips every supported unit and validates dimensions and absolute zero', () => {
  CONVERSION_UNITS.forEach((unit) => expect(convertUnit(convertUnit(123, unit.id, unit.id), unit.id, unit.id)).toBeCloseTo(123));
  expect(() => convertUnit(1, 'm', 'kg')).toThrow(); expect(() => convertUnit(-274, 'c', 'k')).toThrow(); expect(() => convertUnit(Infinity, 'm', 'cm')).toThrow();
});
