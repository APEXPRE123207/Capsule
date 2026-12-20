

import { useRef } from 'react';
import type { RefObject } from 'react';
import { DEFAULT_ACCENT_COLOR } from '../utils/constants';
import { useWaveInit } from './useWaveInit';
import { useWaveLoop } from './useWaveLoop';
import type { RgbTuple } from '../types';

export function useWaveRenderer(canvasRef: RefObject<HTMLCanvasElement | null>, bgColor: RgbTuple, playing = true, accentColor: RgbTuple = DEFAULT_ACCENT_COLOR): void {
  const bgColorRef = useRef(bgColor);
  bgColorRef.current = bgColor;
  const accentColorRef = useRef(accentColor);
  accentColorRef.current = accentColor;

  const glRef = useWaveInit(canvasRef, playing);
  useWaveLoop(canvasRef, playing, glRef, bgColorRef, accentColorRef);
}