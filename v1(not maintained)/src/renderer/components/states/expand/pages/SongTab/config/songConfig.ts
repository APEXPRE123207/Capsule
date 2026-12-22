



import type { WaveLayer } from '../types/songTypes';


export const VISIBLE_LINES = 5;


export const WAVE_TIME_STEP = 0.025;


export const WAVE_LAYERS: readonly WaveLayer[] = [
  { ampRatio: 0.22, freq: 1.8, phase: 0, speed: 1.0, alpha: 0.15 },
  { ampRatio: 0.17, freq: 2.5, phase: 1.2, speed: 0.7, alpha: 0.10 },
  { ampRatio: 0.12, freq: 3.2, phase: 2.8, speed: 1.3, alpha: 0.07 },
];
