

import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useWaveRenderer } from '../hooks/useWaveRenderer';
import { hexToRgbNorm, SHADER_DEFAULT_BG_RGB } from '../utils/color';
import type { WaveEffectProps } from '../types';

export function WaveEffect({ playing = true, color, accentColor }: WaveEffectProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bgColor, setBgColor] = useState<[number, number, number]>(SHADER_DEFAULT_BG_RGB);

  useEffect(() => {
    if (color) {
      setBgColor(hexToRgbNorm(color));
      return;
    }
    window.api.storeRead('splash-bg-color').then((v) => {
      if (typeof v === 'string' && v) setBgColor(hexToRgbNorm(v));
    }).catch(() => { });
  }, [color]);

  useWaveRenderer(canvasRef, bgColor, playing, accentColor);

  return <canvas ref={canvasRef} className="splash-wave-canvas" />;
}
