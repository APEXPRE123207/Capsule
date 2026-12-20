



import { useEffect, useState } from 'react';

/**
 * Displays local system time (HH:mm), updating on minute boundaries.
 * @param enabled - Whether the clock is enabled.
 * @returns Current local time string (HH:mm).
 */
export function useBeijingClock(enabled: boolean): string {
  const [clockText, setClockText] = useState('');

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const tick = (): void => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const nextText = `${hh}:${mm}`;
      setClockText((prev) => (prev === nextText ? prev : nextText));

      const delayToNextMinute = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds());
      timer = setTimeout(tick, Math.max(50, delayToNextMinute));
    };

    tick();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [enabled]);

  return clockText;
}
