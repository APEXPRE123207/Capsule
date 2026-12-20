



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWaveInit } from '../useWaveInit';
import createWaveGlFixture from '../../utils/test/waveGlFixture';
import { renderWithHooks, resetLifecycle, runEffects, unmountHooks } from './waveLifecycleHarness';

vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  ...(await import('../../../../test/elementHarness')).hookMocks,
  ...(await import('./waveLifecycleHarness')).lifecycleHooks,
}));

beforeEach(() => { resetLifecycle(); });
afterEach(() => { unmountHooks(); vi.restoreAllMocks(); });

describe('wave initialization lifecycle', () => {
  it('does not initialize an inactive canvas and safely cleans up the empty lifecycle', () => {
    const { canvas, getContext } = createWaveGlFixture();
    const glRef = renderWithHooks(() => useWaveInit({ current: canvas }, false));
    runEffects();
    expect(glRef.current).toBeNull();
    expect(getContext).not.toHaveBeenCalled();
    unmountHooks();
    expect(glRef.current).toBeNull();
  });
  it('returns without resources when the public canvas ref has no element', () => {
    const glRef = renderWithHooks(() => useWaveInit({ current: null }, true));
    runEffects();
    expect(glRef.current).toBeNull();
  });
  it('initializes on activation, preserves resources during pause/resume and releases them on unmount', () => {
    const { canvas, gl, getContext, buffer, program } = createWaveGlFixture();
    const canvasRef = { current: canvas };
    const initialRef = renderWithHooks(() => useWaveInit(canvasRef, false));
    runEffects();
    const ref = renderWithHooks(() => useWaveInit(canvasRef, true));
    runEffects();
    expect(ref).toBe(initialRef);
    expect(ref.current?.buffer).toBe(buffer);
    renderWithHooks(() => useWaveInit(canvasRef, false));
    runEffects();
    renderWithHooks(() => useWaveInit(canvasRef, true));
    runEffects();
    expect(getContext).toHaveBeenCalledOnce();
    expect(gl.deleteBuffer).not.toHaveBeenCalled();
    unmountHooks();
    expect(gl.useProgram).toHaveBeenCalledExactlyOnceWith(null);
    expect(gl.bindBuffer).toHaveBeenLastCalledWith(gl.ARRAY_BUFFER, null);
    expect(gl.deleteBuffer).toHaveBeenCalledExactlyOnceWith(buffer);
    expect(gl.deleteProgram).toHaveBeenCalledExactlyOnceWith(program);
    expect(ref.current).toBeNull();
  });
  it('retries initialization after a failed context when playing changes back to true', () => {
    const { canvas, getContext, context } = createWaveGlFixture();
    const canvasRef = { current: canvas };
    getContext.mockReturnValueOnce(null);
    const ref = renderWithHooks(() => useWaveInit(canvasRef, true));
    runEffects();
    expect(ref.current).toBeNull();
    renderWithHooks(() => useWaveInit(canvasRef, false));
    runEffects();
    renderWithHooks(() => useWaveInit(canvasRef, true));
    runEffects();
    expect(ref.current?.gl).toBe(context);
    expect(getContext).toHaveBeenCalledTimes(2);
  });
});
