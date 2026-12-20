

/**
 * @file startupHookHarness.ts
       
 */

import { vi } from 'vitest';
import type { EffectCallback } from 'react';
interface EffectRecord {
  dependencies?: readonly unknown[];
  effect: EffectCallback;
  cleanup?: () => void;
  pending: boolean;
}
interface MemoRecord {
  value: unknown;
  dependencies?: readonly unknown[];
}
const languageData = vi.hoisted(() => ({
  current: 'zh-CN'
}));
export const language = languageData;
const translation = vi.hoisted(() => ({
  t: vi.fn<(key: string, options?: Record<string, unknown>) => string>((key) => key)
}));
export const translationProbe = translation.t;
vi.mock('react-i18next', async (original) => ({
  ...(await original<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: translation.t,
    i18n: {
      language: languageData.current
    }
  })
}));
const runtime = vi.hoisted(() => ({
  cursor: 0,
  effectCursor: 0,
  values: [] as unknown[],
  setters: [] as ((value: unknown) => void)[],
  effects: [] as EffectRecord[]
}));

function same(previous: readonly unknown[] | undefined, next: readonly unknown[] | undefined): boolean {
  return Boolean(previous && next && previous.length === next.length && previous.every((value, index) => Object.is(value, next[index])));
}

function recordEffect(effect: EffectCallback, dependencies?: readonly unknown[]): void {
  const index = runtime.effectCursor++;
  const previous = runtime.effects[index];
  runtime.effects[index] = {
    effect,
    dependencies,
    cleanup: previous?.cleanup,
    pending: previous?.pending || !previous || !same(previous.dependencies, dependencies)
  };
}

export function createHookReactMock(actual: typeof import('react')): Record<string, unknown> {
  return {
    ...actual,
    useState: (initial: unknown) => {
      const index = runtime.cursor++;
      if (!(index in runtime.values)) runtime.values[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
      if (!(index in runtime.setters)) {
        runtime.setters[index] = (value: unknown) => {
          runtime.values[index] = typeof value === 'function' ? (value as (previous: unknown) => unknown)(runtime.values[index]) : value;
        };
      }
      return [runtime.values[index], runtime.setters[index]];
    },
    useRef: (initial: unknown) => {
      const index = runtime.cursor++;
      if (!(index in runtime.values)) {
        runtime.values[index] = {
          current: initial
        };
      }
      return runtime.values[index];
    },
    useCallback: (callback: unknown, dependencies?: readonly unknown[]) => {
      const index = runtime.cursor++;
      const previous = runtime.values[index] as MemoRecord | undefined;
      if (!previous || !same(previous.dependencies, dependencies)) {
        runtime.values[index] = {
          dependencies,
          value: callback
        };
      }
      return (runtime.values[index] as MemoRecord).value;
    },
    useMemo: (factory: () => unknown, dependencies?: readonly unknown[]) => {
      const index = runtime.cursor++;
      const previous = runtime.values[index] as MemoRecord | undefined;
      if (!previous || !same(previous.dependencies, dependencies)) {
        runtime.values[index] = {
          dependencies,
          value: factory()
        };
      }
      return (runtime.values[index] as MemoRecord).value;
    },
    useLayoutEffect: (effect: EffectCallback, dependencies?: readonly unknown[]) => recordEffect(effect, dependencies),
    useEffect: (effect: EffectCallback, dependencies?: readonly unknown[]) => recordEffect(effect, dependencies)
  };
}
vi.mock('react', async (original) => createHookReactMock(await original<typeof import('react')>()));

export function resetHook(): void {
  runtime.cursor = 0;
  runtime.effectCursor = 0;
  runtime.values = [];
  runtime.setters = [];
  runtime.effects = [];
}

export function renderHook<Args extends unknown[], Result>(hook: (...args: Args) => Result, ...args: Args): Result {
  runtime.cursor = 0;
  runtime.effectCursor = 0;
  return hook(...args);
}

export function flushHookEffects(): void {
  runtime.effects.forEach((record, index) => {
    if (!record.pending) return;
    record.cleanup?.();
    const cleanup = record.effect();
    runtime.effects[index] = {
      ...record,
      pending: false,
      cleanup: typeof cleanup === 'function' ? cleanup : undefined
    };
  });
}

export function unmountHook(): void {
  runtime.effects.forEach((record) => record.cleanup?.());
  runtime.effects = [];
}

export async function settleHook(): Promise<void> {
  await Array.from({
    length: 40
  }).reduce<Promise<void>>((previous) => previous.then(() => undefined), Promise.resolve());
}

export function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((accept, fail) => {
    resolve = accept;
    reject = fail;
  });
  return {
    promise,
    resolve,
    reject
  };
}
