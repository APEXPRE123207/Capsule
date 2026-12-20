

export function canPlayBackgroundVideo(video: HTMLVideoElement): boolean {
  if (typeof document !== 'undefined' && document.hidden) return false;
  const opacity = video.parentElement?.style.opacity;
  return opacity === undefined || opacity === '' || Number(opacity) > 0;
}

export function watchBackgroundVideo(video: HTMLVideoElement, shouldLoop: () => boolean = () => false): () => void {
  const reconcile = (): void => {
    if (!canPlayBackgroundVideo(video)) video.pause();
    else if (video.paused) {
      if (video.ended) {
        if (!shouldLoop()) return;
        try { video.currentTime = 0; } catch {  }
      }
      void video.play().catch(() => { });
    }
  };
  const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(reconcile) : null;
  if (video.parentElement) observer?.observe(video.parentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  if (typeof document !== 'undefined') document.addEventListener?.('visibilitychange', reconcile);
  reconcile();
  return () => {
    observer?.disconnect();
    if (typeof document !== 'undefined') document.removeEventListener?.('visibilitychange', reconcile);
    video.pause();
  };
}
