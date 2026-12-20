




export interface ClipboardHistoryItem {
  id: number;
  text: string;
  createdAt: number;
}


export type ClipboardCleanupRange = 'lastHour' | 'today' | 'last7Days' | 'last30Days' | 'olderThan30Days';


export type ClipboardHistoryFilter = 'all' | 'url' | 'text';


export const CLIPBOARD_HISTORY_FILTERS: ClipboardHistoryFilter[] = ['all', 'url', 'text'];


export const CLIPBOARD_HISTORY_FILTER_LABEL_KEYS: Record<ClipboardHistoryFilter, string> = {
  all: 'clipboardHistoryTab.filters.all',
  url: 'clipboardHistoryTab.filters.url',
  text: 'clipboardHistoryTab.filters.text',
};


export const CLIPBOARD_HISTORY_FILTER_DEFAULT_LABELS: Record<ClipboardHistoryFilter, string> = {
  all: 'All',
  url: 'URL',
  text: 'Text',
};


export interface ClipboardHistoryHeaderProps {
  totalCount: number;
  visibleCount: number;
  activeFilter: ClipboardHistoryFilter;
  exportCount: number;
  selectionMode: boolean;
  selectedCount: number;
  countLabel: string;
  onFilterChange: (filter: ClipboardHistoryFilter) => void;
  onClear: () => void;
  onExport: () => void;
  onToggleSelectionMode: () => void;
}


export interface ClipboardHistoryBulkBarProps {
  selectionCollapsing: boolean;
  allSelected: boolean;
  totalCount: number;
  selectedCount: number;
  cleanupRange: ClipboardCleanupRange;
  cleanupMatchedCount: number;
  onToggleSelectAll: () => void;
  onRemoveSelected: () => void;
  onCleanupRangeChange: (range: ClipboardCleanupRange) => void;
  onClearByRange: () => void;
}


export interface ClipboardHistoryItemRowProps {
  item: ClipboardHistoryItem;
  expanded: boolean;
  selected: boolean;
  selectionMode: boolean;
  selectionCollapsing: boolean;
  editText: string;
  editTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onToggleSelect: (id: number) => void;
  onCopy: (item: ClipboardHistoryItem) => void;
  onToggleExpand: (item: ClipboardHistoryItem) => void;
  onEditTextChange: (text: string) => void;
  onEditTextareaRef: (el: HTMLTextAreaElement | null) => void;
  onSaveEdit: (id: number) => void;
  onRemove: (id: number) => void;
}


export interface UseClipboardHistoryItemsReturn {
  items: ClipboardHistoryItem[];
  setItems: React.Dispatch<React.SetStateAction<ClipboardHistoryItem[]>>;
  historyLimit: number;
  loaded: boolean;
  expandedId: number | null;
  setExpandedId: React.Dispatch<React.SetStateAction<number | null>>;
  editText: string;
  setEditText: React.Dispatch<React.SetStateAction<string>>;
  editTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  adjustTextareaHeight: (el: HTMLTextAreaElement | null) => void;
  handleToggleExpand: (item: ClipboardHistoryItem) => void;
  handleSaveEdit: (id: number) => void;
  handleCopy: (item: ClipboardHistoryItem) => void;
}


export interface UseClipboardHistorySelectionReturn {
  selectedIds: number[];
  setSelectedIds: React.Dispatch<React.SetStateAction<number[]>>;
  selectionMode: boolean;
  setSelectionMode: React.Dispatch<React.SetStateAction<boolean>>;
  selectionCollapsing: boolean;
  setSelectionCollapsing: React.Dispatch<React.SetStateAction<boolean>>;
  cleanupRange: ClipboardCleanupRange;
  activeFilter: ClipboardHistoryFilter;
  setActiveFilter: React.Dispatch<React.SetStateAction<ClipboardHistoryFilter>>;
  selectedCount: number;
  selectedIdSet: Set<number>;
  visibleItems: ClipboardHistoryItem[];
  visibleIdSet: Set<number>;
  allSelected: boolean;
  cleanupMatchedIdSet: Set<number>;
  cleanupMatchedCount: number;
  handleToggleSelectionMode: () => void;
  handleToggleSelect: (id: number) => void;
  handleToggleSelectAll: () => void;
  handleCleanupRangeChange: (range: ClipboardCleanupRange) => void;
  handleFilterChange: (filter: ClipboardHistoryFilter) => void;
  handleRemoveSelected: () => void;
  handleClearByRange: () => void;
}


export interface UseClipboardHistoryFeedbackReturn {
  copyFeedback: { type: 'success' | 'error'; text: string } | null;
  showCopyFeedback: (type: 'success' | 'error', text: string) => void;
}
