



import {
  afterEach, describe, expect, it, vi
} from 'vitest';
import {
  drawWave
} from '../drawWave';
import createWaveDrawFixture from './waveDrawFixture';
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('真实音浪单帧绘制', () => {
  it.each([undefined, 0, 1, 1.5, 3])('像素比 %s 限制 DPR 并同步尺寸和全部 GPU uniform', (devicePixelRatio) => {
    vi.stubGlobal('window', {
      devicePixelRatio
    });
    vi.spyOn(performance, 'now').mockReturnValue(1500);
    const {
      canvas, draw, ctx, gl
    } = createWaveDrawFixture();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    drawWave(ctx, canvas, [0.1, 0.2, 0.3], [0.4, 0.5, 0.6]);
    expect([canvas.width, canvas.height]).toEqual([10 * dpr, 20 * dpr]);
    expect(draw.viewport).toHaveBeenCalledWith(0, 0, 10 * dpr, 20 * dpr);
    expect(draw.uniform1f).toHaveBeenCalledWith(null, 1);
    expect(draw.uniform3f).toHaveBeenNthCalledWith(1, null, 0.1, 0.2, 0.3);
    expect(draw.uniform3f).toHaveBeenNthCalledWith(2, null, 0.4, 0.5, 0.6);
    expect(draw.drawArrays).toHaveBeenCalledWith(4, 0, 3);
    expect(gl.bindBuffer).toHaveBeenCalledWith(gl.ARRAY_BUFFER, ctx.buffer);
    drawWave(ctx, canvas, [0, 0, 0], [1, 1, 1]);
    expect(draw.viewport).toHaveBeenCalledTimes(2);
  });
  it('宽度相等而高度变化仍同步，零尺寸夹紧到一个像素', () => {
    vi.stubGlobal('window', {
      devicePixelRatio: 1
    });
    const {
      canvas, ctx
    } = createWaveDrawFixture();
    Object.assign(canvas, {
      width: 10, height: 1
    });
    drawWave(ctx, canvas, [0, 0, 0], [1, 1, 1]);
    expect(canvas.height).toBe(20);
    Object.assign(canvas, {
      clientWidth: 0, clientHeight: 0
    });
    drawWave(ctx, canvas, [0, 0, 0], [1, 1, 1]);
    expect([canvas.width, canvas.height]).toEqual([1, 1]);
  });
});
