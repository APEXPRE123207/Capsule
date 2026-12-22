



import { describe, expect, it } from 'vitest';
import { CalculatorIcon } from '../calculator-icon';

describe('CalculatorIcon', () => {
  it('should contain expected keys', () => {
    expect(CalculatorIcon).toHaveProperty('ARITHMETIC');
    expect(CalculatorIcon).toHaveProperty('BACKSPACE');
    expect(CalculatorIcon).toHaveProperty('CLEAR');
    expect(CalculatorIcon).toHaveProperty('COLLAPSE');
    expect(CalculatorIcon).toHaveProperty('COORDINATE');
    expect(CalculatorIcon).toHaveProperty('DIVISION');
    expect(CalculatorIcon).toHaveProperty('EXPAND');
    expect(CalculatorIcon).toHaveProperty('FRACTION');
    expect(CalculatorIcon).toHaveProperty('HISTORY');
    expect(CalculatorIcon).toHaveProperty('INTEGRATION');
    expect(CalculatorIcon).toHaveProperty('MINUS');
    expect(CalculatorIcon).toHaveProperty('MULTIPLICATION');
    expect(CalculatorIcon).toHaveProperty('N_ROOT');
    expect(CalculatorIcon).toHaveProperty('PERCENTAGE');
    expect(CalculatorIcon).toHaveProperty('PI');
    expect(CalculatorIcon).toHaveProperty('PLUS');
    expect(CalculatorIcon).toHaveProperty('PLUS_MINUS');
    expect(CalculatorIcon).toHaveProperty('ROOT');
    expect(CalculatorIcon).toHaveProperty('SCIENTIFIC');
    expect(CalculatorIcon).toHaveProperty('SIGMA');
  });

  it('all values should be strings ending with .svg', () => {
    Object.entries(CalculatorIcon).forEach(([, value]) => {
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\.\.\/svg\/.+\.svg$/);
    });
  });

  it('should contain exactly 20 keys', () => {
    expect(Object.keys(CalculatorIcon)).toHaveLength(20);
  });
});
