



import type { MouseEvent, PointerEvent, Ref, RefObject } from 'react';
import type { FileTransferItem } from '../../../../store/types/fileTransfer';


export interface FileTransferHeaderProps {
  count: number;
}


export interface FileTransferListProps {
  items: FileTransferItem[];
}


export interface FileTransferItemCardProps {
  item: FileTransferItem;
}


export interface FileTransferDropZoneProps {
  dropZoneRef: Ref<HTMLDivElement>;
  active: boolean;
}


export interface UseFileTransferDropOptions {
  state: string;
  setFileTransfer: () => void;
}


export interface UseFileTransferItemReturn {
  iconBase64: string | null;
  onIconError: () => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: () => void;
}


export interface UseFileTransferPanelReturn {
  items: FileTransferItem[];
  dropZoneRef: RefObject<HTMLDivElement | null>;
  dropZoneActive: boolean;
  handlePointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  handleClick: (event: MouseEvent<HTMLDivElement>) => void;
}
