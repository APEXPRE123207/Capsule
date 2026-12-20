

/**
 * @file settingsLifecycleHarness.ts
       
 */

import { Children, isValidElement, type EffectCallback, type ReactElement, type ReactNode } from 'react';
import { vi } from 'vitest';
interface EffectRecord {
  dependencies?: readonly unknown[];
  effect: EffectCallback;
  cleanup?: () => void;
  pending: boolean;
}
const runtime = vi.hoisted(() => ({
  cursor: 0,
  effectCursor: 0,
  values: [] as unknown[],
  effects: [] as EffectRecord[]
}));
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  useState: (initial: unknown) => {
    const index = runtime.cursor++;
    if (!(index in runtime.values)) runtime.values[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
    return [runtime.values[index], (next: unknown) => {
      runtime.values[index] = typeof next === 'function' ? (next as (previous: unknown) => unknown)(runtime.values[index]) : next;
    }];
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
  useMemo: (factory: () => unknown) => factory(),
  useCallback: (callback: unknown) => callback,
  useEffect: (effect: EffectCallback, dependencies?: readonly unknown[]) => {
    const index = runtime.effectCursor++;
    const previous = runtime.effects[index];
    const pending = previous?.pending || !previous || !dependencies || !previous.dependencies || dependencies.some((value, slot) => !Object.is(value, previous.dependencies?.[slot]));
    runtime.effects[index] = {
      dependencies,
      effect,
      pending,
      cleanup: previous?.cleanup
    };
  }
}));
vi.mock('react-i18next', () => {
  const t = (key: string): string => key;
  return {
    useTranslation: () => ({
      t
    })
  };
});

export function resetLifecycle(): void {
  runtime.cursor = 0;
  runtime.effectCursor = 0;
  runtime.values = [];
  runtime.effects = [];
}

export function render<P extends object>(component: (props: P) => ReactElement, props: P): ReactElement {
  runtime.cursor = 0;
  runtime.effectCursor = 0;
  return component(props);
}

export function flushEffects(): void {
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

export function unmount(): void {
  runtime.effects.forEach((record) => record.cleanup?.());
  runtime.effects = [];
}

export function elements(tree: ReactNode): ReactElement<Record<string, unknown>>[] {
  if (!isValidElement<Record<string, unknown>>(tree)) return Array.isArray(tree) ? tree.flatMap(elements) : [];
  return [tree, ...Children.toArray(tree.props.children as ReactNode).flatMap(elements)];
}

export function text(tree: ReactNode): string {
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  if (Array.isArray(tree)) return tree.map(text).join('');
  return isValidElement<{
    children?: ReactNode;
  }>(tree) ? text(tree.props.children) : '';
}

export function find(tree: ReactNode, predicate: (node: ReactElement<Record<string, unknown>>) => boolean): ReactElement<Record<string, unknown>> {
  const node = elements(tree).find(predicate);
  if (!node) throw new Error('Missing real component element');
  return node;
}

export function trigger(node: ReactElement<Record<string, unknown>>, name: string, value?: unknown): unknown {
  const callback = node.props[name];
  if (typeof callback !== 'function') throw new Error(`Missing event ${name}`);
  return (callback as (event?: unknown) => unknown)(value);
}

export async function settle(): Promise<void> {
  await Array.from({
    length: 16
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
