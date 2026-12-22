

import { useWaveCanvas } from '../hooks/useWaveCanvas';
import type { ReactElement } from 'react';
import type { WaveCanvasProps } from '../types/songTypes';

export function WaveCanvas({ color, playing }: WaveCanvasProps): ReactElement {
  const canvasRef = useWaveCanvas(color, playing);
  return <canvas ref={canvasRef} className="ov-wave-canvas" />;
}
