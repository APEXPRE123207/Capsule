// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License

export interface WheelStepperOptions {
  threshold?: number;
  cooldownMs?: number;
  gestureIdleMs?: number;
  resetMs?: number;
  lockPerGesture?: boolean;
}

export interface WheelStepper {
  consume: (e: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>) => -1 | 0 | 1;
  reset: () => void;
}

export function createWheelStepper(opts: WheelStepperOptions = {}): WheelStepper {
  const {
    threshold = 65,
    cooldownMs = 260,
    gestureIdleMs = 140,
    resetMs = 180,
    lockPerGesture = true,
  } = opts;

  let accum = 0;
  let lastEventAt = 0;
  let lastTriggerAt = 0;
  let lastAbsDelta = 0;
  let locked = false;
  let lockedSign: -1 | 0 | 1 = 0;

  return {
    consume(e) {
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 100 : 1;
      const rawY = e.deltaY * scale;
      const rawX = e.deltaX * scale;
      const absY = Math.abs(rawY);
      const absX = Math.abs(rawX);
      if (absY < 1 || absX > absY * 1.1) return 0;

      const now = performance.now();
      const gap = lastEventAt > 0 ? now - lastEventAt : Infinity;
      const sign: -1 | 1 = rawY > 0 ? 1 : -1;
      const prevAbs = lastAbsDelta;
      lastEventAt = now;
      lastAbsDelta = absY;

      if (gap > resetMs) accum = 0;

      if (locked && lockPerGesture) {
        const reversed = sign !== lockedSign;
        const ended = gap >= gestureIdleMs;
        const pastCooldown = now - lastTriggerAt >= cooldownMs;
        const notch = pastCooldown && absY >= 95 && absY >= prevAbs * 0.9;
        if (reversed || ended || notch) {
          locked = false;
          lockedSign = 0;
          accum = 0;
        } else {
          return 0;
        }
      }

      if (now - lastTriggerAt < cooldownMs) return 0;
      if (accum !== 0 && (accum > 0 ? 1 : -1) !== sign) accum = 0;
      accum += rawY;
      if (Math.abs(accum) < threshold) return 0;

      accum = 0;
      lastTriggerAt = now;
      if (lockPerGesture) {
        locked = true;
        lockedSign = sign;
      }
      return sign;
    },
    reset() {
      accum = 0;
      lastEventAt = 0;
      lastTriggerAt = 0;
      lastAbsDelta = 0;
      locked = false;
      lockedSign = 0;
    },
  };
}

export const navWheelStepper = createWheelStepper({
  threshold: 65,
  cooldownMs: 260,
  gestureIdleMs: 140,
});
