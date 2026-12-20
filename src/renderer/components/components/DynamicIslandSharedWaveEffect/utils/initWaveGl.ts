

import {
  WAVE_FRAGMENT_SHADER,
  WAVE_VERTEX_SHADER,
} from '../config/waveShaders';
import type { WaveGlContext } from '../types';
import { compileWaveShader } from './compileWaveShader';

export function initWaveGl(canvas: HTMLCanvasElement): WaveGlContext | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const vert = compileWaveShader(gl, gl.VERTEX_SHADER, WAVE_VERTEX_SHADER);
  const frag = compileWaveShader(gl, gl.FRAGMENT_SHADER, WAVE_FRAGMENT_SHADER);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[WaveEffect] shader link failed:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  return {
    gl,
    program,
    buffer,
    posLoc: gl.getAttribLocation(program, 'aPosition'),
    resLoc: gl.getUniformLocation(program, 'uResolution'),
    timeLoc: gl.getUniformLocation(program, 'uTime'),
    bgColorLoc: gl.getUniformLocation(program, 'uBgColor'),
    accentColorLoc: gl.getUniformLocation(program, 'uAccentColor'),
    startTime: performance.now(),
  };
}
