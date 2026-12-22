/**
 * Normalizes wheel events and gates discrete page/tab/value stepping so laptop
 * touchpad inertia and micro-deltas do not skip multiple pages per gesture.
 */

export interface WheelStepperOptions {
  /** Accumulated normalized deltaY (px) required to emit a single step. */
  threshold?: number;
  /** Minimum ms between consecutive steps. */
  cooldownMs?: number;
  /** Quiet gap (ms) after which an ongoing touchpad gesture is considered ended. */
  gestureIdleMs?: number;
  /** Quiet gap (ms) after which partial accumulated delta resets. */
  resetMs?: number;
  /**
   * When true (default, best for page/tab navigation), one continuous swipe or
   * its decaying inertia tail only fires a single step until the finger lifts
   * (gestureIdleMs pause), direction reverses, or a discrete mouse-wheel notch arrives.
   * When false (best for numeric steppers like countdown digits), continuous scrolling
   * repeats at cooldownMs intervals once threshold is reached.
   */
  lockPerGesture?: boolean;
}

export interface WheelStepper {
  /** Returns -1, 0, or 1 indicating the discrete step direction for this event. */
  consume: (event: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>) => -1 | 0 | 1;
  /** Clears accumulated delta and gesture lock. */
  reset: () => void;
}

function normalizeDelta(delta: number, deltaMode: number): number {
  if (deltaMode === 1) return delta * 32; // DOM_DELTA_LINE
  if (deltaMode === 2) return delta * 100; // DOM_DELTA_PAGE
  return delta;
}

export function createWheelStepper(options: WheelStepperOptions = {}): WheelStepper {
  const {
    threshold = 65,
    cooldownMs = 260,
    gestureIdleMs = 140,
    resetMs = 180,
    lockPerGesture = true,
  } = options;

  let accum = 0;
  let lastEventAt = 0;
  let lastTriggerAt = 0;
  let lastAbsDelta = 0;
  let locked = false;
  let lockedSign: -1 | 0 | 1 = 0;

  const reset = (): void => {
    accum = 0;
    lastEventAt = 0;
    lastTriggerAt = 0;
    lastAbsDelta = 0;
    locked = false;
    lockedSign = 0;
  };

  const consume = (event: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>): -1 | 0 | 1 => {
    const rawY = normalizeDelta(event.deltaY, event.deltaMode);
    const rawX = normalizeDelta(event.deltaX, event.deltaMode);
    const absY = Math.abs(rawY);
    const absX = Math.abs(rawX);

    // Ignore micro-jitter and predominantly horizontal gestures
    if (absY < 1 || absX > absY * 1.1) return 0;

    const now = performance.now();
    const gap = lastEventAt > 0 ? now - lastEventAt : Infinity;
    const sign: -1 | 1 = rawY > 0 ? 1 : -1;
    const prevAbsDelta = lastAbsDelta;
    lastEventAt = now;
    lastAbsDelta = absY;

    if (gap > resetMs) {
      accum = 0;
    }

    if (locked && lockPerGesture) {
      const reversed = sign !== lockedSign;
      const gestureEnded = gap >= gestureIdleMs;
      const pastCooldown = now - lastTriggerAt >= cooldownMs;
      const discreteNotch = pastCooldown && absY >= 95 && absY >= prevAbsDelta * 0.9;

      if (reversed || gestureEnded || discreteNotch) {
        locked = false;
        lockedSign = 0;
        accum = 0;
      } else {
        return 0;
      }
    }

    if (now - lastTriggerAt < cooldownMs) {
      return 0;
    }

    // Reset partial accumulator if direction reversed mid-accumulation
    if (accum !== 0 && (accum > 0 ? 1 : -1) !== sign) {
      accum = 0;
    }

    accum += rawY;
    if (Math.abs(accum) < threshold) {
      return 0;
    }

    accum = 0;
    lastTriggerAt = now;
    if (lockPerGesture) {
      locked = true;
      lockedSign = sign;
    }
    return sign;
  };

  return { consume, reset };
}

/**
 * Shared stepper for cross-state island navigation (Hover <-> Expand <-> MaxExpand)
 * so touchpad inertia from a transition swipe cannot skip pages in the newly mounted view.
 */
export const navigationWheelStepper = createWheelStepper({
  threshold: 65,
  cooldownMs: 260,
  gestureIdleMs: 140,
});
