

import type { RgbTuple } from '../types';

export const SHADER_DEFAULT_BG_RGB: RgbTuple = [0.002, 0.004, 0.005];

export function hexToRgbNorm(hex: string): RgbTuple {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return SHADER_DEFAULT_BG_RGB;
  return [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255];
}
