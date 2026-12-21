// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useRef } from 'react';
import { hexToRgb, hslToRgb, invoke } from '../lib/ipc';
import type { Settings } from '../types';

function sampleRoundedRect(s: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  const topLen = Math.max(0, w - 2 * rad);
  const sideLen = Math.max(0, h - 2 * rad);
  const arcLen = 0.5 * Math.PI * rad;
  const segs = [topLen, arcLen, sideLen, arcLen, topLen, arcLen, sideLen, arcLen];
  const total = segs.reduce((a, b) => a + b, 0);
  let d = ((s % total) + total) % total;

  if (d < segs[0]) return { x: rad + d, y: 0, nx: 0, ny: 1 };
  d -= segs[0];
  if (d < segs[1]) {
    const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return { x: w - rad + Math.cos(a) * rad, y: rad + Math.sin(a) * rad, nx: -Math.cos(a), ny: -Math.sin(a) };
  }
  d -= segs[1];
  if (d < segs[2]) return { x: w, y: rad + d, nx: -1, ny: 0 };
  d -= segs[2];
  if (d < segs[3]) {
    const a = (d / arcLen) * (Math.PI / 2);
    return { x: w - rad + Math.cos(a) * rad, y: h - rad + Math.sin(a) * rad, nx: -Math.cos(a), ny: -Math.sin(a) };
  }
  d -= segs[3];
  if (d < segs[4]) return { x: w - rad - d, y: h, nx: 0, ny: -1 };
  d -= segs[4];
  if (d < segs[5]) {
    const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return { x: rad + Math.cos(a) * rad, y: h - rad + Math.sin(a) * rad, nx: -Math.cos(a), ny: -Math.sin(a) };
  }
  d -= segs[5];
  if (d < segs[6]) return { x: 0, y: h - rad - d, nx: 1, ny: 0 };
  d -= segs[6];
  const a = Math.PI + (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
  return { x: rad + Math.cos(a) * rad, y: rad + Math.sin(a) * rad, nx: -Math.cos(a), ny: -Math.sin(a) };
}

interface VisualizerProps {
  active: boolean;
  settings: Settings;
  albumColor: [number, number, number] | null;
  islandRef: React.RefObject<HTMLDivElement | null>;
}

export function BorderVisualizer({ active, settings, albumColor, islandRef }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  const albumColorRef = useRef(albumColor);
  settingsRef.current = settings;
  albumColorRef.current = albumColor;

  useEffect(() => {
    const canvas = canvasRef.current;
    const island = islandRef.current;
    if (!active || settings.lightsEnabled === false) {
      island?.classList.remove('glow-active', 'light-orbit');
      document.documentElement.style.setProperty('--viz-bass', '0');
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let raf = 0;
    let phase = 0;
    let smooth = 0;
    let target = 0.08;

    const peakTimer = window.setInterval(() => {
      invoke<number>('audio_peak')
        .then((p) => { target = Math.max(0.06, Math.min(1, Number(p) || 0)); })
        .catch(() => { target = 0; });
    }, 60);

    const tick = () => {
      const s = settingsRef.current;
      phase += 0.032;
      smooth += (target - smooth) * 0.22;
      const bass = Math.min(1, smooth * 1.6);

      let color: [number, number, number];
      if (s.lightsColorMode === 'rainbow') color = hslToRgb((phase * 45) % 360, 88, 62);
      else if (s.lightsColorMode === 'capsule') color = hslToRgb(235 + Math.sin(phase * 1.4) * 45, 92, 68);
      else if (s.lightsColorMode === 'white') color = [255, 255, 255];
      else if (s.lightsColorMode === 'cyan') color = [56, 189, 248];
      else if (s.lightsColorMode === 'purple') color = [168, 85, 247];
      else if (s.lightsColorMode === 'sunset') color = [251, 146, 60];
      else if (s.lightsColorMode === 'emerald') color = [52, 211, 153];
      else if (s.lightsColorMode === 'custom') color = hexToRgb(s.lightsCustomColor);
      else color = albumColorRef.current || hexToRgb(s.accent);

      const root = document.documentElement.style;
      root.setProperty('--viz-rgb', `${color[0]}, ${color[1]}, ${color[2]}`);
      root.setProperty('--viz-color', `rgb(${color[0]}, ${color[1]}, ${color[2]})`);
      root.setProperty('--viz-bass', bass.toFixed(3));
      island?.classList.toggle('glow-active', s.lightsOuterGlow !== false);
      island?.classList.toggle('light-orbit', s.lightsOrbitRing !== false);

      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(1, Math.round(rect.width * dpr));
          const h = Math.max(1, Math.round(rect.height * dpr));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          ctx.clearRect(0, 0, w, h);
          if (s.lightsBorderBars === true && island) {
            const cssRadius = parseFloat(getComputedStyle(island).borderRadius) || 26;
            const inset = 2 * dpr;
            const iw = Math.max(2, w - inset * 2);
            const ih = Math.max(2, h - inset * 2);
            const ir = Math.max(0, Math.min(cssRadius * dpr - inset, iw / 2, ih / 2));
            const perim = 2 * Math.max(0, iw - 2 * ir) + 2 * Math.max(0, ih - 2 * ir) + 2 * Math.PI * ir;
            const count = Math.max(36, Math.min(160, Math.floor(perim / (8 * dpr))));
            const maxLen = Math.min(5.5 * dpr, Math.min(w, h) * 0.085);

            ctx.save();
            ctx.translate(inset, inset);
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(1.5, 2 * dpr);
            for (let i = 0; i < count; i++) {
              const p = sampleRoundedRect((i / count) * perim, iw, ih, ir);
              const w1 = Math.sin(phase * 5.0 + i * 0.42);
              const w2 = Math.sin(phase * 2.8 - i * 0.21);
              const energy = Math.max(0, 0.24 + 0.76 * (0.55 * Math.abs(w1) + 0.45 * Math.abs(w2)));
              const len = 1 * dpr + bass * energy * maxLen;
              const alpha = Math.min(0.85, 0.14 + bass * energy * 0.65);
              ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x + p.nx * len, p.y + p.ny * len);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      window.clearInterval(peakTimer);
      cancelAnimationFrame(raf);
      island?.classList.remove('glow-active', 'light-orbit');
      document.documentElement.style.setProperty('--viz-bass', '0');
    };
  }, [active, settings.lightsEnabled, islandRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      aria-hidden="true"
    />
  );
}

export function MiniEq({ bars = 4, active }: { bars?: number; active: boolean }) {
  return (
    <div className="flex h-3.5 items-end gap-[2.5px] shrink-0" aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="w-[2.5px] rounded-full transition-all duration-100"
          style={{
            background: 'var(--viz-color)',
            height: active ? `calc(4px + var(--viz-bass) * ${6 + ((i * 5) % 7)}px)` : '4px',
          }}
        />
      ))}
    </div>
  );
}
