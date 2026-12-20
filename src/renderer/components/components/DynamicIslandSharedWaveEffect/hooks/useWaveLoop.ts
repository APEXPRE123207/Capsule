

import { useEffect } from 'react';
import type { RefObject } from 'react';
import { drawWave } from '../utils/drawWave';
import type { RgbTuple, WaveGlContext } from '../types';

export function useWaveLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  playing: boolean,
  glRef: React.MutableRefObject<WaveGlContext | null>,
  bgColorRef: React.MutableRefObject<RgbTuple>,
  accentColorRef: React.MutableRefObject<RgbTuple>,
): void {
  useEffect(() => {
    if (!playing) return;

    const ctx = glRef.current;
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;

    let rafId = 0;

    const frame = (): void => {
      drawWave(ctx, canvas, bgColorRef.current, accentColorRef.current);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(rafId); };
  }, [canvasRef, playing]);
}
