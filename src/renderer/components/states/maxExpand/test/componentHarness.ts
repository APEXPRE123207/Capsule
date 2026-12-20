

/**
 * @file componentHarness.ts
       
 */

import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { beforeEach, vi } from 'vitest';

const hooks = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as (() => void | (() => void))[] }));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  const mocked = {
    ...actual,
    useState: (initial: unknown) => {
      const index = hooks.cursor++;
      if (!(index in hooks.values)) hooks.values[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
      return [hooks.values[index], (next: unknown) => {
        hooks.values[index] = typeof next === 'function' ? (next as (previous: unknown) => unknown)(hooks.values[index]) : next;
      }];
    },
    useRef: (initial: unknown) => {
      const index = hooks.cursor++;
      if (!(index in hooks.values)) hooks.values[index] = { current: initial };
      return hooks.values[index];
    },
    useMemo: (factory: () => unknown) => factory(),
    useCallback: (callback: unknown) => callback,
    useEffect: (effect: () => void | (() => void)) => hooks.effects.push(effect),
    useLayoutEffect: (effect: () => void | (() => void)) => hooks.effects.push(effect),
    useId: () => 'test-detail',
    useImperativeHandle: (ref: { current: unknown } | null, factory: () => unknown) => {
      if (ref) Object.assign(ref, { current: factory() });
    },
  };
  return { ...mocked, default: mocked };
});

vi.mock('react-i18next', async (importOriginal) => ({
  ...await importOriginal<typeof import('react-i18next')>(),
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => options ? `${key}:${JSON.stringify(options)}` : key,
    i18n: { language: 'en-US', resolvedLanguage: 'en-US' },
  }),
  Trans: ({ children }: { children: ReactNode }) => children,
}));

beforeEach(() => { hooks.cursor = 0; hooks.values = []; });

export function render(component: unknown, props: object = {}): ReactNode {
  hooks.cursor = 0;
  hooks.effects = [];
  if (typeof component === 'function') return (component as (input: object) => ReactNode)(props);
  const wrapped = component as { type?: unknown; render?: (input: object, ref: null) => ReactNode };
  if (wrapped.render) return wrapped.render(props, null);
  return render(wrapped.type, props);
}

export function flushEffects(): (() => void)[] {
  return hooks.effects.map((effect) => effect()).filter((cleanup): cleanup is () => void => typeof cleanup === 'function');
}

export function nodes(tree: ReactNode, selector: unknown): ReactElement<Record<string, unknown>>[] {
  if (!isValidElement<Record<string, unknown>>(tree)) {
    return Array.isArray(tree) ? tree.flatMap((child: ReactNode) => nodes(child, selector)) : [];
  }
  const matches = tree.type === selector || (typeof selector === 'string' && selector.startsWith('.')
    && typeof tree.props.className === 'string' && tree.props.className.split(' ').includes(selector.slice(1)));
  return [...(matches ? [tree] : []), ...Children.toArray(tree.props.children as ReactNode).flatMap((child) => nodes(child, selector))];
}

export function value(tree: ReactNode, selector: unknown, name: string, index = 0): unknown {
  const node = nodes(tree, selector)[index];
  if (!node) throw new Error(`Missing element ${String(selector)} at ${index}`);
  return node.props[name];
}

export function trigger(tree: ReactNode, selector: unknown, name: string, ...args: unknown[]): unknown {
  const handler = value(tree, selector, name) as (...input: unknown[]) => unknown;
  return handler(...args);
}

export function text(tree: ReactNode): string {
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  if (Array.isArray(tree)) return tree.map((child: ReactNode) => text(child)).join('');
  if (isValidElement<{ children?: ReactNode }>(tree)) return text(tree.props.children);
  return '';
}
