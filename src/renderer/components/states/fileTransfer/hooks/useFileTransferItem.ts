

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FILE_TRANSFER_DRAG_THRESHOLD } from '../config/fileTransferConfig';
import type { UseFileTransferItemReturn } from '../types/fileTransferTypes';

export function useFileTransferItem(path: string): UseFileTransferItemReturn {
  const [iconBase64, setIconBase64] = useState<string | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    window.api.getFileIcon(path).then((data) => {
      if (!cancelled) setIconBase64(data);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, [path]);

  const onIconError = (): void => {
    setIconBase64(null);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>): void => {
    if (event.button !== 0) return;
    originRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>): void => {
    const origin = originRef.current;
    if (!origin) return;
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < FILE_TRANSFER_DRAG_THRESHOLD) return;
    originRef.current = null;
    window.api.startFileDrag([path]).catch((error: unknown) => {
      console.error('[fileTransfer] start drag failed:', error);
    });
  };

  const onPointerUp = (): void => {
    if (!originRef.current) return;
    originRef.current = null;
    window.api.openFile(path).catch(() => { });
  };

  return { iconBase64, onIconError, onPointerDown, onPointerMove, onPointerUp };
}
