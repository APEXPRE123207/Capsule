



import { useEffect, useState } from 'react';
import type { AlbumItem, UseAlbumSelectionReturn } from '../types/albumTypes';


export function useAlbumSelection(
  items: AlbumItem[],
  filteredItems: AlbumItem[],
  activeId: number | null,
  setActiveId: React.Dispatch<React.SetStateAction<number | null>>,
  removeItemsByIds: (ids: Set<number>) => void,
): UseAlbumSelectionReturn {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());
  const [selectMode, setSelectMode] = useState(false);


  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const existing = new Set(items.map((item) => item.id));
      const next = new Set<number>();
      prev.forEach((id) => {
        if (existing.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [items]);

  const selectedCount = selectedIds.size;
  const visibleSelectedCount = filteredItems.filter((item) => selectedIds.has(item.id)).length;
  const allVisibleSelected = filteredItems.length > 0 && visibleSelectedCount === filteredItems.length;

  const handleToggleItemSelection = (id: number): void => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAllVisible = (): void => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filteredItems.forEach((item) => next.delete(item.id));
      } else {
        filteredItems.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  const handleClearSelection = (): void => {
    setSelectedIds(new Set());
  };

  const handleToggleSelectMode = (): void => {
    setSelectMode((prev) => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  };


  const handleRemoveSelectedItems = (): void => {
    if (selectedIds.size === 0) return;
    if (activeId !== null && selectedIds.has(activeId)) setActiveId(null);
    removeItemsByIds(selectedIds);
    handleClearSelection();
  };

  return {
    selectedIds,
    setSelectedIds,
    selectMode,
    selectedCount,
    visibleSelectedCount,
    allVisibleSelected,
    handleToggleItemSelection,
    handleSelectAllVisible,
    handleClearSelection,
    handleToggleSelectMode,
    handleRemoveSelectedItems,
  };
}
