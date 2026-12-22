



import type { DragEvent, RefObject } from 'react';


export interface AppShortcut {
  id: number;
  name: string;
  path: string;
  iconBase64: string | null;
}


export interface UseToolsTabReturn {
  apps: AppShortcut[];
  dragOver: boolean;
  dropError: boolean;
  dropDuplicate: boolean;
  editingId: number | null;
  editName: string;
  editRef: RefObject<HTMLInputElement | null>;
  setEditName: (name: string) => void;
  setEditingId: (id: number | null) => void;
  handleDrop: (e: DragEvent) => Promise<void>;
  handleDragEnter: (e: DragEvent) => void;
  handleDragOver: (e: DragEvent) => void;
  handleDragLeave: (e: DragEvent) => void;
  removeApp: (id: number) => void;
  startEdit: (app: AppShortcut) => void;
  confirmEdit: () => void;
  openApp: (path: string) => void;
}
