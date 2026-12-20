

import { type ReactElement } from 'react';
import { useFileTransferPanel } from '../hooks/useFileTransferPanel';
import '../styles/file-transfer.css';
import { FileTransferDropZone } from './FileTransferDropZone';
import { FileTransferHeader } from './FileTransferHeader';
import { FileTransferList } from './FileTransferList';

export function FileTransferContent(): ReactElement {
  const { items, dropZoneRef, dropZoneActive, handlePointerDown, handleClick } = useFileTransferPanel();

  return (
    <div
      className="file-transfer-panel"
      data-file-transfer-dismiss=""
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <FileTransferHeader count={items.length} />
      {items.length > 0 ? (
        <FileTransferList items={items} />
      ) : (
        <FileTransferDropZone dropZoneRef={dropZoneRef} active={dropZoneActive} />
      )}
    </div>
  );
}
