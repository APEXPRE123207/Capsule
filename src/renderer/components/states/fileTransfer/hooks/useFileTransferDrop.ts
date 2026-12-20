

import { useEffect, useRef } from 'react';
import { addFileTransferPaths } from '../../../../store/fileTransferStore';
import useIslandStore from '../../../../store/slices';
import { FILE_TRANSFER_DROP_STATES } from '../config/fileTransferConfig';
import type { UseFileTransferDropOptions } from '../types/fileTransferTypes';

export function useFileTransferDrop({ state, setFileTransfer }: UseFileTransferDropOptions): void {
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {

    const unsubscribe = window.api.onNativeDragEnter((paths) => {
      if (paths.length > 0 && FILE_TRANSFER_DROP_STATES.has(stateRef.current)) setFileTransfer();
    });

    const handleDrop = (event: DragEvent): void => {
      if (!FILE_TRANSFER_DROP_STATES.has(stateRef.current)) return;
      
      if (stateRef.current !== 'fileTransfer' && useIslandStore.getState().uiStateLocked) return;
      const paths = Array.from(event.dataTransfer?.files ?? [], (file) => window.api.getPathForFile(file)).filter(Boolean);
      if (paths.length === 0) return;
      event.preventDefault();
      addFileTransferPaths(paths);
      if (stateRef.current !== 'fileTransfer') setFileTransfer();
    };

    document.addEventListener('drop', handleDrop);
    return () => {
      unsubscribe();
      document.removeEventListener('drop', handleDrop);
    };
  }, [setFileTransfer]);
}
