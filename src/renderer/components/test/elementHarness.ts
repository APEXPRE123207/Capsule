

import { vi } from 'vitest';
import type { EffectCallback, ReactElement, ReactNode, SetStateAction } from 'react';
export interface TestElement extends ReactElement<Record<string, unknown>> {
  props: Record<string, unknown> & {
    children?: ReactNode;
  };
}
const state: unknown[] = [];
let cursor = 0;

export function resetState(values: unknown[] = []): void {
  state.splice(0, state.length, ...values);
  cursor = 0;
}

export function rewindState(): void {
  cursor = 0;
}
export const hookMocks = {
  useState<T>(initial: T | (() => T)): [
    T,
    (next: SetStateAction<T>) => void
  ] {
    const index = cursor++;
    if (!(index in state)) { state[index] = typeof initial === 'function' ? (initial as () => T)() : initial; }
    return [state[index] as T, (next) => {
      state[index] = typeof next === 'function' ? (next as (previous: T) => T)(state[index] as T) : next;
    }];
  },
  useEffect: vi.fn<(effect: EffectCallback, dependencies?: readonly unknown[]) => void>(),
  useLayoutEffect: vi.fn<(effect: EffectCallback, dependencies?: readonly unknown[]) => void>(),
  useMemo: <T>(factory: () => T): T => factory(),
  useCallback: <T>(callback: T): T => callback,
  useRef: <T>(current: T): {
    current: T;
  } => ({ current }),
};

export function elements(value: ReactNode): TestElement[] {
  if (Array.isArray(value)) { return value.flatMap(elements); }
  if (value === null || typeof value !== 'object' || !('props' in value)) { return []; }
  const element = value as TestElement;
  return [element, ...elements(element.props.children)];
}

export function textContent(value: ReactNode): string {
  if (Array.isArray(value)) { return value.map(textContent).join(''); }
  if (typeof value === 'string' || typeof value === 'number') { return String(value); }
  if (value === null || typeof value !== 'object' || !('props' in value)) { return ''; }
  return textContent((value as TestElement).props.children);
}

export function findElement(value: ReactNode, predicate: (element: TestElement) => boolean): TestElement {
  const found = elements(value).find(predicate);
  if (!found) { throw new Error('目标组件没有渲染预期的节点'); }
  return found;
}

export function elementProps(value: ReactNode): TestElement['props'] {
  return findElement(value, () => true).props;
}

export function invoke(element: TestElement, eventName: string, argument?: unknown): unknown {
  const callback = element.props[eventName];
  if (typeof callback !== 'function') { throw new Error(`缺少事件回调：${eventName}`); }
  return (callback as (event?: unknown) => unknown)(argument);
}

export const translate = (key: string): string => key;
