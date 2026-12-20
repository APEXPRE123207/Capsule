



import type { Dispatch, DragEvent, SetStateAction } from 'react';
import type { DownloadPageKey } from '../../tools/config/downloadToolConfig';
import type { FileCompressionPageKey } from '../../tools/config/fileCompressionToolConfig';
import type { FormatFactoryPageKey } from '../../tools/config/formatFactoryToolConfig';
import type { ToolboxIndexCardId, ToolboxNavCardDef, ToolboxSidebarKey } from '../../tools/config/commonToolboxConfig';

export type { ToolboxIndexCardId, ToolboxNavCardDef, ToolboxSidebarKey } from '../../tools/config/commonToolboxConfig';


export interface ToolboxSidebarItem {
  key: ToolboxSidebarKey;
  labelKey: string;
  sidebarLabelKey?: string;
}


export interface ToolboxSearchResult extends ToolboxNavCardDef {
  localizedLabel: string;
  localizedDesc: string;
}


export interface ToolboxNavigationState {
  activeSidebar: ToolboxSidebarKey;
  setActiveSidebar: Dispatch<SetStateAction<ToolboxSidebarKey>>;
  downloadPage: DownloadPageKey;
  setDownloadPage: Dispatch<SetStateAction<DownloadPageKey>>;
  fileCompressionPage: FileCompressionPageKey;
  setFileCompressionPage: Dispatch<SetStateAction<FileCompressionPageKey>>;
  formatFactoryPage: FormatFactoryPageKey;
  setFormatFactoryPage: Dispatch<SetStateAction<FormatFactoryPageKey>>;
  navEditMode: boolean;
  navSaving: boolean;
  navSaveError: boolean;
  dragOverIdx: number | null;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  visibleCards: ToolboxNavCardDef[];
  hiddenCards: ToolboxNavCardDef[];
  searchResults: ToolboxSearchResult[] | null;
  resetToolboxNavConfig: () => void;
  navigateByCard: (cardId: ToolboxIndexCardId) => void;
  toggleNavEditMode: () => Promise<void>;
  removeCard: (cardId: ToolboxIndexCardId) => void;
  addCard: (cardId: ToolboxIndexCardId) => void;
  handleDragStart: (event: DragEvent<HTMLDivElement>, index: number) => void;
  handleDragOver: (event: DragEvent<HTMLDivElement>, index: number) => void;
  handleDragLeave: () => void;
  handleDrop: (event: DragEvent<HTMLDivElement>, index: number) => void;
  handleDragEnd: () => void;
}
