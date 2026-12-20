

import { useEffect, useState } from 'react';
import type { DownloadProgressData } from '../config/notificationTypes';

export function useUpdateDownloadProgress(
  type: string | undefined,
): DownloadProgressData | null {
  const [progress, setProgress] = useState<DownloadProgressData | null>(null);

  useEffect(() => {
    if (type !== 'update-downloading') {
      setProgress(null);
      return;
    }
    const unsub = window.api?.onUpdaterProgress?.((data) => {
      setProgress(data);
    });
    return () => {
      unsub?.();
    };
  }, [type]);

  return progress;
}
