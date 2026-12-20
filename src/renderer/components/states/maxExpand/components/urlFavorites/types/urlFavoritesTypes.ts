



import type { Dispatch, SetStateAction, RefObject, DragEvent } from 'react';


export interface UrlFavoriteItem {
  id: number;
  url: string;
  title: string;
  note: string;
  folder: string;
  createdAt: number;
}


export type UrlFavoritesFormat = 'json' | 'html';


export interface UseUrlFavoritesReturn {
  favorites: UrlFavoriteItem[];
  urlInput: string;
  setUrlInput: Dispatch<SetStateAction<string>>;
  expandedId: number | null;
  focusedId: number | null;
  importFormat: UrlFavoritesFormat;
  setImportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  exportFormat: UrlFavoritesFormat;
  setExportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  folderToolsOpen: boolean;
  setFolderToolsOpen: Dispatch<SetStateAction<boolean>>;
  importExportOpen: boolean;
  setImportExportOpen: Dispatch<SetStateAction<boolean>>;
  statusMessage: string;
  draggingId: number | null;
  dragOverId: number | null;
  activeFolder: string;
  setActiveFolder: Dispatch<SetStateAction<string>>;
  newFolderInput: string;
  setNewFolderInput: Dispatch<SetStateAction<string>>;
  editUrlInput: string;
  setEditUrlInput: Dispatch<SetStateAction<string>>;
  editNoteInput: string;
  setEditNoteInput: Dispatch<SetStateAction<string>>;
  editFolderInput: string;
  setEditFolderInput: Dispatch<SetStateAction<string>>;
  importInputRef: RefObject<HTMLInputElement | null>;
  totalCount: number;
  folders: string[];
  visibleFavorites: UrlFavoriteItem[];
  visibleCount: number;
  placeholder: string;
  handleAdd: () => void;
  handleOpen: (url: string) => void;
  handleToggleExpand: (item: UrlFavoriteItem) => void;
  handleSaveEdit: (id: number) => void;
  handleRemove: (id: number) => void;
  handleImportClick: () => void;
  handleCreateFolder: () => void;
  handleClearFolder: (folder: string) => void;
  handleImportFile: (file: File | null) => void;
  handleExport: () => void;
  dragMovedRef: RefObject<boolean>;
  handleDragStart: (e: DragEvent<HTMLButtonElement>, id: number) => void;
  handleDragOver: (e: DragEvent<HTMLDivElement>, id: number) => void;
  handleDrop: (e: DragEvent<HTMLDivElement>, id: number) => void;
  resetDragState: () => void;
}


export interface UrlFavoritesHeaderProps {
  activeFolder: string;
  visibleCount: number;
  totalCount: number;
}


export interface UrlFavoritesInputBarProps {
  urlInput: string;
  setUrlInput: Dispatch<SetStateAction<string>>;
  placeholder: string;
  onAdd: () => void;
  folderToolsOpen: boolean;
  onToggleFolderTools: () => void;
  importExportOpen: boolean;
  onToggleImportExport: () => void;
}


export interface UrlFavoritesFolderPanelProps {
  folderToolsOpen: boolean;
  folders: string[];
  activeFolder: string;
  setActiveFolder: Dispatch<SetStateAction<string>>;
  newFolderInput: string;
  setNewFolderInput: Dispatch<SetStateAction<string>>;
  onCreateFolder: () => void;
  onClearFolder: (folder: string) => void;
}


export interface UrlFavoritesImportExportPanelProps {
  importExportOpen: boolean;
  importInputRef: RefObject<HTMLInputElement | null>;
  importFormat: UrlFavoritesFormat;
  setImportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  exportFormat: UrlFavoritesFormat;
  setExportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  onImportClick: () => void;
  onImportFile: (file: File | null) => void;
  onExport: () => void;
  hasFavorites: boolean;
}


export interface UrlFavoritesStatusProps {
  message: string;
}


export interface UrlFavoritesItemProps {
  item: UrlFavoriteItem;
  isExpanded: boolean;
  isFocused: boolean;
  isDragOver: boolean;
  isDragging: boolean;
  editUrlInput: string;
  setEditUrlInput: Dispatch<SetStateAction<string>>;
  editNoteInput: string;
  setEditNoteInput: Dispatch<SetStateAction<string>>;
  editFolderInput: string;
  setEditFolderInput: Dispatch<SetStateAction<string>>;
  onToggleExpand: (item: UrlFavoriteItem) => void;
  onOpen: (url: string) => void;
  onSaveEdit: (id: number) => void;
  onRemove: (id: number) => void;
  onDragStart: (e: DragEvent<HTMLButtonElement>, id: number) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, id: number) => void;
  onDrop: (e: DragEvent<HTMLDivElement>, id: number) => void;
  onDragEnd: () => void;
  dragMovedRef: RefObject<boolean>;
}
