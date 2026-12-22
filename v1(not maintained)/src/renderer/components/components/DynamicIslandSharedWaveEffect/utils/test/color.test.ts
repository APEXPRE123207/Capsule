



import { describe, expect, it } from 'vitest';
import { hexToRgbNorm, SHADER_DEFAULT_BG_RGB } from '../color';

describe('wave shader RGB conversion', () => {
  it.each(['#FF8000', '#ff8000', 'FF8000'])('converts full six-digit color %s into normalized components', (hex) => {
    const [red, green, blue] = hexToRgbNorm(hex);
    expect(red).toBe(1);
    expect(green).toBeCloseTo(128 / 255);
    expect(blue).toBe(0);
  });
  it.each(['', '#fff', '#fffffff', '#GG0000', ' #ffffff ', 'red'])('uses the shader default for unsupported color %j', (hex) => {
    expect(hexToRgbNorm(hex)).toBe(SHADER_DEFAULT_BG_RGB);
  });
});
