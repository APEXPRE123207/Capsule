



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compileWaveShader } from '../compileWaveShader';
import createWaveGlFixture from './waveGlFixture';

beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => { }); });
afterEach(() => vi.restoreAllMocks());

describe('wave shader compilation', () => {
  it('uploads the provided source and returns the successfully compiled native handle', () => {
    const { gl, vertex, context } = createWaveGlFixture();
    expect(compileWaveShader(context, gl.VERTEX_SHADER, 'void main() {}')).toBe(vertex);
    expect(gl.shaderSource).toHaveBeenCalledWith(vertex, 'void main() {}');
    expect(gl.compileShader).toHaveBeenCalledWith(vertex);
    expect(gl.getShaderParameter).toHaveBeenCalledWith(vertex, gl.COMPILE_STATUS);
    expect(gl.deleteShader).not.toHaveBeenCalled();
  });
  it('returns null without uploads when native shader allocation fails', () => {
    const { gl, context } = createWaveGlFixture();
    gl.createShader.mockReturnValue(null);
    expect(compileWaveShader(context, gl.VERTEX_SHADER, 'source')).toBeNull();
    expect(gl.shaderSource).not.toHaveBeenCalled();
    expect(gl.deleteShader).not.toHaveBeenCalled();
  });
  it('warns with the compile log and deletes a failed shader exactly once', () => {
    const { gl, vertex, context } = createWaveGlFixture();
    gl.getShaderParameter.mockReturnValue(false);
    expect(compileWaveShader(context, gl.VERTEX_SHADER, 'source')).toBeNull();
    expect(console.warn).toHaveBeenCalledWith('[WaveEffect] shader compile failed:', 'compile error');
    expect(gl.deleteShader).toHaveBeenCalledExactlyOnceWith(vertex);
  });
});
