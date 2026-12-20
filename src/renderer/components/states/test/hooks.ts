

export interface HookSlots { cursor: number; values: unknown[]; effects: Array<() => unknown>; }

export function mockHooks(actual: typeof import('react'), slots: HookSlots) {
  const hookState = slots;
  const overrides = {
    useState: (initial: unknown) => {
      const index = hookState.cursor++;
      if (!(index in hookState.values)) hookState.values[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
      return [hookState.values[index], (next: unknown) => { hookState.values[index] = typeof next === 'function' ? (next as (prev: unknown) => unknown)(hookState.values[index]) : next; }];
    },
    useRef: (initial: unknown) => ({ current: initial }),
    useMemo: (callback: () => unknown) => callback(),
    useCallback: (callback: unknown) => callback,
    useEffect: (callback: () => unknown) => { hookState.effects.push(callback); },
    useLayoutEffect: (callback: () => unknown) => { hookState.effects.push(callback); },
  };
  return { ...actual, ...overrides, default: { ...actual, ...overrides } };
}
