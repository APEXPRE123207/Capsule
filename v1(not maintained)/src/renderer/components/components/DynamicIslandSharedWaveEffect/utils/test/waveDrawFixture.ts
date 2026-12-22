

import {
  vi
} from 'vitest';
import createWaveGlFixture from './waveGlFixture';
import type {
  WaveGlContext
} from '../../types';

export default function createWaveDrawFixture() {
  const fixture = createWaveGlFixture();
  const draw = {
    viewport: vi.fn<WebGLRenderingContext['viewport']>(),
    enableVertexAttribArray: vi.fn<WebGLRenderingContext['enableVertexAttribArray']>(),
    vertexAttribPointer: vi.fn<WebGLRenderingContext['vertexAttribPointer']>(),
    uniform2f: vi.fn<WebGLRenderingContext['uniform2f']>(),
    uniform1f: vi.fn<WebGLRenderingContext['uniform1f']>(),
    uniform3f: vi.fn<WebGLRenderingContext['uniform3f']>(),
    drawArrays: vi.fn<WebGLRenderingContext['drawArrays']>(),
  };
  Object.assign(fixture.context, draw, {
    FLOAT: 5126, TRIANGLES: 4
  });
  Object.assign(fixture.canvas, {
    clientWidth: 10, clientHeight: 20, width: 0, height: 0
  });
  const ctx: WaveGlContext = {
    gl: fixture.context, program: fixture.program, buffer: fixture.buffer, posLoc: 2, resLoc: null, timeLoc: null, bgColorLoc: null, accentColorLoc: null, startTime: 500
  };
  return {
    draw, ctx, ...fixture
  };
}
