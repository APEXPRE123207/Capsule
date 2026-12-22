

interface VideoProbeResult {
  width: number;
  height: number;
  durationSec: number;
  poster?: string;
}

export default function probeVideo(url: string, signal: AbortSignal, capturePoster = false): Promise<VideoProbeResult | null> {
  if (signal.aborted) return Promise.resolve(null);
  return new Promise((resolve) => {
    const probe = document.createElement('video');
    probe.crossOrigin = 'anonymous';
    probe.preload = capturePoster ? 'auto' : 'metadata';
    probe.muted = true;
    probe.playsInline = true;
    let settled = false;
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    const onAbort = (): void => finish(null);
    const timeout = setTimeout(onAbort, 15000);
    const finish = (result: VideoProbeResult | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      signal.removeEventListener('abort', onAbort);
      probe.onloadedmetadata = null;
      probe.onloadeddata = null;
      probe.onerror = null;
      probe.pause();
      probe.removeAttribute('src');
      probe.load();
      resolve(result);
    };
    signal.addEventListener('abort', onAbort, { once: true });
    const onReady = (): void => {
      const result: VideoProbeResult = {
        width: probe.videoWidth,
        height: probe.videoHeight,
        durationSec: Number.isFinite(probe.duration) ? probe.duration : 0,
      };
      if (capturePoster && result.width > 0 && result.height > 0) {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 640 / Math.max(result.width, result.height));
        canvas.width = Math.max(1, Math.round(result.width * scale));
        canvas.height = Math.max(1, Math.round(result.height * scale));
        try {
          const context = canvas.getContext('2d');
          if (context) {
            context.drawImage(probe, 0, 0, canvas.width, canvas.height);
            result.poster = canvas.toDataURL('image/jpeg', 0.86);
          }
        } catch {
          
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      }
      finish(result);
    };
    if (capturePoster) probe.onloadeddata = onReady;
    else probe.onloadedmetadata = onReady;
    probe.onerror = onAbort;
    probe.src = url;
  });
}
