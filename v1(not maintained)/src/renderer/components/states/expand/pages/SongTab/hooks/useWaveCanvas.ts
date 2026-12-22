

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { WAVE_LAYERS, WAVE_TIME_STEP } from '../config/songConfig';
import type { RgbColor } from '../types/songTypes';

export function useWaveCanvas(color: RgbColor, playing: boolean): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const tRef = useRef(0);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const sizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    const dpr = window.devicePixelRatio;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  const draw = useCallback(() => {
    sizeCanvas();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio;
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    ctx.clearRect(0, 0, W, H);

    if (playingRef.current) tRef.current += WAVE_TIME_STEP;

    const [r, g, b] = color;
    WAVE_LAYERS.forEach((w) => {
      const amp = H * w.ampRatio;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${w.alpha})`;
      ctx.lineWidth = 2;
      for (let x = 0; x <= W; x += 2) {
        const nx = x / W;
        const y = H / 2
          + Math.sin(nx * Math.PI * w.freq + tRef.current * w.speed + w.phase) * amp
          + Math.cos(nx * Math.PI * w.freq * 0.6 + tRef.current * w.speed * 0.8) * amp * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    rafRef.current = requestAnimationFrame(draw);
  }, [color, sizeCanvas]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  return canvasRef;
}
