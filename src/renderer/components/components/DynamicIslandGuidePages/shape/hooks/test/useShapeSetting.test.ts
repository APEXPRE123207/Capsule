



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShapeSetting } from '../useShapeSetting';
import { flushHookEffects, renderHook, resetHook, settleHook, unmountHook } from '../../../../../hooks/test/startupHookHarness';
vi.mock('react', async (original) => {
  const actual = await original<typeof import('react')>();
  const { createHookReactMock } = await import('../../../../../hooks/test/startupHookHarness');
  return createHookReactMock(actual);
});
const get = vi.fn();
const set = vi.fn();
const unsubscribe = vi.fn();
let notify!: (channel: string, value: unknown) => void;
beforeEach(() => {
  resetHook();
  get.mockReset().mockResolvedValue('notch');
  set.mockReset().mockResolvedValue(undefined);
  unsubscribe.mockReset();
  vi.stubGlobal('window', {
    api: {
      shapeModeGet: get,
      shapeModeSet: set,
      onSettingsChanged: (listener: typeof notify) => { notify = listener; return unsubscribe; },
    }
  });
});
afterEach(() => { unmountHook(); vi.unstubAllGlobals(); });
describe('guide shape settings', () => {
  it.each(['notch', 'pill', 'invalid'])('loads persisted value %s', async (value) => {
    get.mockResolvedValue(value);
    renderHook(useShapeSetting);
    flushHookEffects();
    await settleHook();
    expect(renderHook(useShapeSetting).mode).toBe(value === 'pill' ? 'pill' : 'notch');
  });
  it('contains read and write rejection and retains optimistic state', async () => {
    get.mockRejectedValue(new Error('read failed'));
    set.mockRejectedValue(new Error('write failed'));
    renderHook(useShapeSetting);
    flushHookEffects();
    await settleHook();
    expect(renderHook(useShapeSetting).mode).toBe('notch');
    renderHook(useShapeSetting).setMode('pill');
    await settleHook();
    expect(set).toHaveBeenCalledWith('pill');
    expect(renderHook(useShapeSetting).mode).toBe('pill');
  });
  it('synchronizes matching settings events and removes subscriptions', async () => {
    renderHook(useShapeSetting);
    flushHookEffects();
    await settleHook();
    notify('other:channel', 'pill');
    expect(renderHook(useShapeSetting).mode).toBe('notch');
    notify('island:shape-mode', 'pill');
    expect(renderHook(useShapeSetting).mode).toBe('pill');
    notify('island:shape-mode', 'notch');
    expect(renderHook(useShapeSetting).mode).toBe('notch');
    notify('island:shape-mode', null);
    expect(renderHook(useShapeSetting).mode).toBe('notch');
    unmountHook();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
