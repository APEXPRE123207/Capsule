

let sequence = 0;

export default function scheduleDeadline(deadline: number, callback: () => void): () => void {
  const id = 'reminder-' + (++sequence);
  let active = true;
  let fallback: ReturnType<typeof setTimeout> | undefined;
  let unsubscribe: (() => void) | undefined;
  const fire = (): void => {
    if (!active) return;
    active = false;
    clearTimeout(fallback);
    unsubscribe?.();
    callback();
  };
  const useFallback = (): void => {
    if (active) fallback = setTimeout(fire, Math.max(0, deadline - Date.now()));
  };
  if (window.api?.scheduleWakeup && window.api?.onSettingsChanged) {
    unsubscribe = window.api.onSettingsChanged((channel, value) => {
      if (channel === 'runtime:wakeup' && value === id) fire();
    });
    window.api.scheduleWakeup(id, deadline).then((ok) => { if (!ok) useFallback(); }).catch(useFallback);
  } else useFallback();
  return () => {
    active = false;
    clearTimeout(fallback);
    unsubscribe?.();
    void window.api?.scheduleWakeup?.(id, null).catch(() => { });
  };
}
