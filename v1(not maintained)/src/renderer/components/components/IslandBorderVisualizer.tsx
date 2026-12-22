/*
 * Capsule - Dynamic Island for Windows.
 */

/**
 * @file IslandBorderVisualizer.tsx
 * @description Renders sound-reactive bars hugging the entire rounded perimeter of the island shell.
 */

import { useEffect, useRef, type ReactElement } from 'react';
import { getLiveAudioLevel } from '../hooks/useMusicLights';
import type { MusicLightColorMode } from '../../utils/musicLights';

interface IslandBorderVisualizerProps {
  active: boolean;
  playing: boolean;
  colorMode: MusicLightColorMode;
  dominantColor: readonly [number, number, number];
}

interface PerimeterSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
  t: number;
}

/**
 * Samples evenly spaced points along a rounded rectangle's perimeter along with inward unit normals.
 */
function sampleRoundedRect(w: number, h: number, radius: number, count: number): PerimeterSample[] {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const straightW = Math.max(0, w - 2 * r);
  const straightH = Math.max(0, h - 2 * r);
  const arcLen = 0.5 * Math.PI * r;
  const total = 2 * straightW + 2 * straightH + 4 * arcLen;
  if (total <= 0) return [];

  const samples: PerimeterSample[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    let d = t * total;

    // 1. Top edge (left -> right)
    if (d <= straightW) {
      samples.push({ x: r + d, y: 0, nx: 0, ny: 1, t });
      continue;
    }
    d -= straightW;
    // 2. Top-right corner
    if (d <= arcLen) {
      const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      samples.push({ x: w - r + Math.cos(a) * r, y: r + Math.sin(a) * r, nx: -Math.cos(a), ny: -Math.sin(a), t });
      continue;
    }
    d -= arcLen;
    // 3. Right edge (top -> bottom)
    if (d <= straightH) {
      samples.push({ x: w, y: r + d, nx: -1, ny: 0, t });
      continue;
    }
    d -= straightH;
    // 4. Bottom-right corner
    if (d <= arcLen) {
      const a = (d / arcLen) * (Math.PI / 2);
      samples.push({ x: w - r + Math.cos(a) * r, y: h - r + Math.sin(a) * r, nx: -Math.cos(a), ny: -Math.sin(a), t });
      continue;
    }
    d -= arcLen;
    // 5. Bottom edge (right -> left)
    if (d <= straightW) {
      samples.push({ x: w - r - d, y: h, nx: 0, ny: -1, t });
      continue;
    }
    d -= straightW;
    // 6. Bottom-left corner
    if (d <= arcLen) {
      const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      samples.push({ x: r + Math.cos(a) * r, y: h - r + Math.sin(a) * r, nx: -Math.cos(a), ny: -Math.sin(a), t });
      continue;
    }
    d -= arcLen;
    // 7. Left edge (bottom -> top)
    if (d <= straightH) {
      samples.push({ x: 0, y: h - r - d, nx: 1, ny: 0, t });
      continue;
    }
    d -= straightH;
    // 8. Top-left corner
    const a = Math.PI + Math.min(1, d / (arcLen || 1)) * (Math.PI / 2);
    samples.push({ x: r + Math.cos(a) * r, y: r + Math.sin(a) * r, nx: -Math.cos(a), ny: -Math.sin(a), t });
  }
  return samples;
}

function barColorFor(
  t: number,
  hueShift: number,
  colorMode: MusicLightColorMode,
  dominantColor: readonly [number, number, number],
  alpha: number,
): string {
  if (colorMode === 'white') {
    return `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  }
  if (colorMode === 'rainbow') {
    const hue = (t * 360 + hueShift) % 360;
    return `hsla(${hue.toFixed(1)}, 95%, 64%, ${alpha.toFixed(3)})`;
  }
  if (colorMode === 'capsule') {
    // Smooth purple (#c084fc) -> electric blue (#4f6eff) -> cyan (#22d3ee) loop
    const w = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 + hueShift * 0.03);
    const r = Math.round(192 * (1 - w) + 34 * w);
    const g = Math.round(132 * (1 - w) + 211 * w);
    const b = Math.round(252 * (1 - w) + 238 * w);
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
  const [dr, dg, db] = dominantColor;
  // Slightly brighten very dark album tones so bars stay vivid on the dark glass border.
  const lift = dr + dg + db < 140 ? 1.45 : 1.05;
  const r = Math.min(255, Math.round(dr * lift + 20));
  const g = Math.min(255, Math.round(dg * lift + 20));
  const b = Math.min(255, Math.round(db * lift + 20));
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

/**
 * Canvas overlay drawing live audio-reactive bars hugging the rounded border of the Dynamic Island.
 * Uses inward-pointing bars so nothing ever clips outside the transparent desktop window bounds.
 */
export function IslandBorderVisualizer({
  active,
  playing,
  colorMode,
  dominantColor,
}: IslandBorderVisualizerProps): ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ playing, colorMode, dominantColor });
  propsRef.current = { playing, colorMode, dominantColor };

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let radius = 24;
    let samples: PerimeterSample[] = [];
    let barLevels: number[] = [];
    let phase = 0;
    let hueShift = 0;

    const rebuildGeometry = (): void => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const style = window.getComputedStyle(parent);
      const parsedRadius = Number.parseFloat(style.borderTopLeftRadius || '24');
      radius = Number.isFinite(parsedRadius) ? parsedRadius : 24;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const perimeter = 2 * (width + height);
      const count = Math.max(28, Math.min(88, Math.round(perimeter / 11)));
      samples = sampleRoundedRect(width, height, radius, count);
      if (barLevels.length !== count) {
        barLevels = new Array<number>(count).fill(0.16);
      }
    };

    rebuildGeometry();
    const observer = new ResizeObserver(rebuildGeometry);
    observer.observe(parent);

    const draw = (): void => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      const { playing: isPlaying, colorMode: mode, dominantColor: domColor } = propsRef.current;
      const live = getLiveAudioLevel();
      const energy = isPlaying ? Math.max(0.08, live.energy) : 0.04;
      phase += isPlaying ? 0.08 + energy * 0.14 : 0.015;
      hueShift = (hueShift + (isPlaying ? 0.9 + energy * 1.4 : 0.25)) % 360;

      ctx.clearRect(0, 0, width, height);

      // Subtle glowing rim hugging the rounded border.
      const inset = 1.2;
      const rimR = Math.max(0, Math.min(radius - inset, (width - inset * 2) / 2, (height - inset * 2) / 2));
      ctx.beginPath();
      ctx.roundRect(inset, inset, Math.max(0, width - inset * 2), Math.max(0, height - inset * 2), rimR);
      ctx.lineWidth = isPlaying ? 1.2 + energy * 1.6 : 1;
      ctx.strokeStyle = barColorFor(0.25, hueShift, mode, domColor, isPlaying ? 0.28 + energy * 0.45 : 0.16);
      ctx.stroke();

      // Bars radiating softly inward from the entire rounded perimeter.
      const maxLen = Math.max(7, Math.min(13, height * 0.24));
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.6;

      const count = samples.length;
      for (let i = 0; i < count; i += 1) {
        const s = samples[i];
        const waveA = 0.5 + 0.5 * Math.sin(s.t * Math.PI * 6 + phase * 1.3);
        const waveB = 0.5 + 0.5 * Math.sin(s.t * Math.PI * 14 - phase * 1.9 + i * 0.55);
        const target = isPlaying
          ? Math.max(0.18, Math.min(1, 0.12 + energy * (0.45 + waveA * 0.45 + waveB * 0.35)))
          : 0.12;
        const prev = barLevels[i] ?? 0.14;
        const level = prev + (target - prev) * (target > prev ? 0.42 : 0.18);
        barLevels[i] = level;

        const len = 2.5 + level * maxLen;
        const startOffset = 2.0;
        const x0 = s.x + s.nx * startOffset;
        const y0 = s.y + s.ny * startOffset;
        const x1 = s.x + s.nx * (startOffset + len);
        const y1 = s.y + s.ny * (startOffset + len);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = barColorFor(
          s.t,
          hueShift,
          mode,
          domColor,
          isPlaying ? Math.min(0.96, 0.32 + level * 0.65) : 0.22,
        );
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="island-border-visualizer" aria-hidden="true" />;
}
