



import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useClipboardHistoryFeedback } from '../useClipboardHistoryFeedback';
import { FEEDBACK_DURATION_MS } from '../../config/clipboardHistoryConfig';
import { flushHookEffects, renderHook, resetHook, unmountHook } from '../../../../../../hooks/test/startupHookHarness';

vi.mock('react', async (original) => {
  const actual = await original<typeof import('react')>();
  const { createHookReactMock } = await import('../../../../../../hooks/test/startupHookHarness');
  return createHookReactMock(actual);
});

beforeEach(() => {
  resetHook();
  vi.useFakeTimers();
  vi.stubGlobal('window', { setTimeout, clearTimeout });
});

afterEach(() => {
  unmountHook();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('重复反馈替换旧反馈且重新计时，只有最新反馈到期才清除', () => {
  const hook = renderHook(useClipboardHistoryFeedback);
  flushHookEffects();
  expect(hook.copyFeedback).toBeNull();
  hook.showCopyFeedback('success', 'copied');
  expect(renderHook(useClipboardHistoryFeedback).copyFeedback).toEqual({ type: 'success', text: 'copied' });
  vi.advanceTimersByTime(500);
  hook.showCopyFeedback('error', 'retry');
  expect(vi.getTimerCount()).toBe(1);
  vi.advanceTimersByTime(FEEDBACK_DURATION_MS - 500);
  expect(renderHook(useClipboardHistoryFeedback).copyFeedback).toEqual({ type: 'error', text: 'retry' });
  vi.advanceTimersByTime(500);
  expect(renderHook(useClipboardHistoryFeedback).copyFeedback).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

it.each([false, true])('卸载反馈组件时取消已建立的定时器：%s', (withFeedback) => {
  const hook = renderHook(useClipboardHistoryFeedback);
  flushHookEffects();
  if (withFeedback) hook.showCopyFeedback('success', 'copied');
  unmountHook();
  expect(vi.getTimerCount()).toBe(0);
});
