

let nextTransitionId = 0;
let activeTransitionId = 0;
let activeKind: 'state' | 'shape' = 'state';
const listeners = new Set<() => void>();

export function beginIslandWindowTransition(from: string, to: string, kind: 'state' | 'shape' = 'state'): number {
  if (from !== to) {
    activeTransitionId = ++nextTransitionId;
    activeKind = kind;
    window.api?.beginWindowTransition?.(activeTransitionId);
    listeners.forEach((listener) => listener());
  }
  return activeTransitionId;
}

export function getIslandWindowTransitionId(kind?: 'state' | 'shape'): number {
  if (kind && kind !== activeKind) return 0;
  return activeTransitionId;
}

export function subscribeIslandWindowTransition(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function completeIslandWindowTransition(transitionId: number): void {
  if (!transitionId || transitionId !== activeTransitionId) return;
  const shell = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('.island-shell');
  
  const animations = shell?.getAnimations?.().filter((animation) => {
    if (animation.playState === 'finished' || animation.playState === 'idle') return false;
    const effect = animation.effect as KeyframeEffect | null;
    if (!effect?.getKeyframes || !Number.isFinite(effect.getComputedTiming().endTime)) return false;
    return effect.getKeyframes().some((frame) => Object.keys(frame).some((key) =>
      ['width', 'height', 'transform', 'clipPath', 'paddingInline', 'paddingInlineStart', 'paddingInlineEnd'].includes(key)
      || (key.startsWith('border') && key.endsWith('Radius'))));
  }) ?? [];
  if (animations.length) {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    void (async () => {
      await Promise.allSettled(animations.map((animation) => animation.finished));
      if (transitionId !== activeTransitionId) return;
      requestAnimationFrame(() => completeIslandWindowTransition(transitionId));
    })();
    return;
  }
  window.api?.completeWindowTransition?.(transitionId);
  activeTransitionId = 0;
  listeners.forEach((listener) => listener());
}
