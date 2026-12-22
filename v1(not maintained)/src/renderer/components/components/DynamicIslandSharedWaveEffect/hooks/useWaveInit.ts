

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { initWaveGl } from '../utils/initWaveGl';
import type { WaveGlContext } from '../types';

export function useWaveInit(canvasRef: RefObject<HTMLCanvasElement | null>, playing: boolean): React.MutableRefObject<WaveGlContext | null> {
  const glRef = useRef<WaveGlContext | null>(null);

  useEffect(() => {
    if (!playing) return;
    if (glRef.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    glRef.current = initWaveGl(canvas);
  }, [canvasRef, playing]);

  useEffect(() => () => {
    const ctx = glRef.current;
    if (!ctx) return;
    
    ctx.gl.useProgram(null);
    ctx.gl.bindBuffer(ctx.gl.ARRAY_BUFFER, null);
    ctx.gl.deleteBuffer(ctx.buffer);
    ctx.gl.deleteProgram(ctx.program);
    glRef.current = null;
  }, [canvasRef]);

  return glRef;
}
