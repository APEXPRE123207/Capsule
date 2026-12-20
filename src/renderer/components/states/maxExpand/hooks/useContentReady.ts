

import { useEffect, useState } from 'react';

export function useContentReady(deferContent: boolean): boolean {
  const [contentReady, setContentReady] = useState(!deferContent);

  useEffect(() => {
    if (!deferContent) {
      setContentReady(true);
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => setContentReady(true));
    return () => window.cancelAnimationFrame(raf);
  }, [deferContent]);

  return contentReady;
}
