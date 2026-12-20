

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { FILE_TRANSFER_STORE_KEY, loadFileTransferItems, useFileTransferStore } from '../../../../store/fileTransferStore';
import useIslandStore from '../../../../store/slices';
import type { UseFileTransferPanelReturn } from '../types/fileTransferTypes';

export function useFileTransferPanel(): UseFileTransferPanelReturn {
  const items = useFileTransferStore((store) => store.items);
  const returnFromAuth = useIslandStore((store) => store.returnFromAuth);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const pressedTargetRef = useRef<EventTarget | null>(null);
  const [dropZoneActive, setDropZoneActive] = useState(false);

  useEffect(() => {
    loadFileTransferItems().catch(() => { });
    return window.api.onSettingsChanged((channel) => {
      if (channel === `store:${FILE_TRANSFER_STORE_KEY}`) loadFileTransferItems().catch(() => { });
    });
  }, []);

  useEffect(() => window.api.onNativeDragPosition((position) => {
    const target = position && document.elementFromPoint(position.x, position.y);
    setDropZoneActive(dropZoneRef.current?.contains(target) ?? false);
  }), []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent): void => {
      if (
        event.key !== 'Escape'
        || event.repeat
        || event.defaultPrevented
        || useIslandStore.getState().state !== 'fileTransfer'
      ) return;
      event.preventDefault();
      returnFromAuth();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [returnFromAuth]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    pressedTargetRef.current = event.target;
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation();
    const pressedTarget = pressedTargetRef.current;
    pressedTargetRef.current = null;
    
    if (event.target !== pressedTarget || !(event.target instanceof Element)) return;
    
    const owner = event.target.closest('[data-file-transfer-dismiss], button, .file-transfer-card');
    if (owner?.hasAttribute('data-file-transfer-dismiss')) {
      returnFromAuth();
    }
  };

  return { items, dropZoneRef, dropZoneActive, handlePointerDown, handleClick };
}
