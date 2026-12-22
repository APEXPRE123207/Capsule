

import { useEffect, type Dispatch, type SetStateAction } from 'react';

export function useResetOnTypeChange(
  type: string | undefined,
  urls: string[] | undefined,
  currentClipboardUrl: string,
  icon: string | undefined,
  setCurrentUrlIndex: Dispatch<SetStateAction<number>>,
  setClipboardFaviconIndex: Dispatch<SetStateAction<number>>,
  setUseClipboardVectorFallbackIcon: Dispatch<SetStateAction<boolean>>,
): void {
  useEffect(() => {
    setCurrentUrlIndex(0);
  }, [type, urls, setCurrentUrlIndex]);

  useEffect(() => {
    setClipboardFaviconIndex(0);
  }, [type, currentClipboardUrl, setClipboardFaviconIndex]);

  useEffect(() => {
    setUseClipboardVectorFallbackIcon(false);
  }, [type, currentClipboardUrl, icon, setUseClipboardVectorFallbackIcon]);
}
