

import { hookMocks, resetState, rewindState } from '../../../../test/elementHarness';
import type { DependencyList, EffectCallback } from 'react';
interface EffectSlot {
  dependencies?: DependencyList;
  callback: EffectCallback;
  cleanup?: () => void;
  pending: boolean;
}
const effects: EffectSlot[] = [];
const refs: {
  current: unknown;
}[] = [];
let effectCursor = 0;
let refCursor = 0;
let memoCursor = 0;
const memoValues: {
  dependencies?: DependencyList;
  value: unknown;
}[] = [];
export const lifecycleHooks = {
  
  useMemo<T>(factory: () => T, dependencies?: DependencyList): T {
    const index = memoCursor++;
    const previous = memoValues[index];
    if (!previous || !dependencies || !previous.dependencies || dependencies.length !== previous.dependencies.length || dependencies.some((value, dependency) => !Object.is(value, previous.dependencies?.[dependency]))) {
      memoValues[index] = {
        dependencies,
        value: factory()
      };
    }
    return memoValues[index].value as T;
  },
  
  useCallback<T>(callback: T, dependencies?: DependencyList): T {
    return lifecycleHooks.useMemo(() => callback, dependencies);
  },
  
  useEffect(this: void, callback: EffectCallback, dependencies?: DependencyList): void {
    const index = effectCursor++;
    const previous = effects[index];
    const pending = !previous || !dependencies || !previous.dependencies || dependencies.length !== previous.dependencies.length || dependencies.some((value, dependency) => !Object.is(value, previous.dependencies?.[dependency]));
    effects[index] = {
      dependencies,
      callback,
      cleanup: previous?.cleanup,
      pending: pending || Boolean(previous?.pending)
    };
  },
  
  useRef<T>(current: T): {
    current: T;
  } {
    const index = refCursor++;
    refs[index] ??= {
      current
    };
    return refs[index] as {
      current: T;
    };
  }
};

export function resetLifecycle(): void {
  resetState();
  effects.length = 0;
  refs.length = 0;
  memoValues.length = 0;
  effectCursor = 0;
  refCursor = 0;
  memoCursor = 0;
  hookMocks.useEffect.mockClear();
}

export function renderWithHooks<T>(render: () => T): T {
  rewindState();
  effectCursor = 0;
  refCursor = 0;
  memoCursor = 0;
  return render();
}

export function runEffects(): void {
  effects.forEach((slot, index) => {
    if (!slot.pending) return;
    slot.cleanup?.();
    const cleanup = slot.callback();
    effects[index] = {
      ...slot,
      cleanup: typeof cleanup === 'function' ? cleanup : undefined,
      pending: false
    };
  });
}

export function unmountHooks(): void {
  effects.forEach((slot, index) => {
    slot.cleanup?.();
    effects[index] = {
      ...slot,
      cleanup: undefined
    };
  });
}
