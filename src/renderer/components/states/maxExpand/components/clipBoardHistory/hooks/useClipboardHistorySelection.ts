

/**
 * @file useClipboardHistorySelection.ts
       
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SELECTION_COLLAPSE_ANIMATION_MS } from '../config/clipboardHistoryConfig';
import type { ClipboardCleanupRange, ClipboardHistoryFilter, ClipboardHistoryItem, UseClipboardHistorySelectionReturn } from '../types/clipboardHistoryTypes';
import { isItemInCleanupRange, matchesClipboardFilter } from '../utils/clipboardHistoryUtils';

export function useClipboardHistorySelection(
  items: ClipboardHistoryItem[],
  setItems: React.Dispatch<React.SetStateAction<ClipboardHistoryItem[]>>,
  expandedId: number | null,
  setExpandedId: React.Dispatch<React.SetStateAction<number | null>>,
  setEditText: React.Dispatch<React.SetStateAction<string>>,
): UseClipboardHistorySelectionReturn {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectionCollapsing, setSelectionCollapsing] = useState(false);
  const [cleanupRange, setCleanupRange] = useState<ClipboardCleanupRange>('today');
  const [activeFilter, setActiveFilter] = useState<ClipboardHistoryFilter>('all');
  const selectionCollapseTimerRef = useRef<number | null>(null);

  const visibleItems = useMemo(
    () => items.filter((item) => matchesClipboardFilter(item, activeFilter)),
    [activeFilter, items],
  );

  useEffect(() => {
    const itemIds = new Set(items.map((item) => item.id));
    setSelectedIds((prev) => prev.filter((id) => itemIds.has(id)));
  }, [items]);

  useEffect(() => () => {
    if (selectionCollapseTimerRef.current !== null) {
      window.clearTimeout(selectionCollapseTimerRef.current);
    }
  }, []);

  const selectedCount = selectedIds.length;
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleIdSet = useMemo(() => new Set(visibleItems.map((item) => item.id)), [visibleItems]);
  const visibleCount = visibleItems.length;
  const allSelected = visibleCount > 0 && visibleItems.every((item) => selectedIdSet.has(item.id));
  const cleanupMatchedIdSet = useMemo(() => {
    const now = Date.now();
    return new Set(visibleItems.filter((item) => isItemInCleanupRange(item, cleanupRange, now)).map((item) => item.id));
  }, [visibleItems, cleanupRange]);
  const cleanupMatchedCount = cleanupMatchedIdSet.size;

  const collapseSelectionMode = useCallback((): void => {
    if (!selectionMode || selectionCollapsing) return;
    setSelectionCollapsing(true);
    if (selectionCollapseTimerRef.current !== null) {
      window.clearTimeout(selectionCollapseTimerRef.current);
    }
    selectionCollapseTimerRef.current = window.setTimeout(() => {
      setSelectionMode(false);
      setSelectionCollapsing(false);
      setSelectedIds([]);
      selectionCollapseTimerRef.current = null;
    }, SELECTION_COLLAPSE_ANIMATION_MS);
  }, [selectionMode, selectionCollapsing]);

  const handleToggleSelectionMode = useCallback((): void => {
    if (selectionMode) {
      collapseSelectionMode();
      return;
    }
    if (selectionCollapseTimerRef.current !== null) {
      window.clearTimeout(selectionCollapseTimerRef.current);
      selectionCollapseTimerRef.current = null;
    }
    setSelectionCollapsing(false);
    setSelectionMode(true);
    setSelectedIds(Array.from(cleanupMatchedIdSet));
  }, [selectionMode, collapseSelectionMode, cleanupMatchedIdSet]);

  const handleToggleSelect = useCallback((id: number): void => {
    setSelectedIds((prev) => (
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id]
    ));
  }, []);

  const handleToggleSelectAll = useCallback((): void => {
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
      return;
    }
    setSelectedIds((prev) => Array.from(new Set([
      ...prev,
      ...visibleItems.map((item) => item.id),
    ])));
  }, [allSelected, visibleIdSet, visibleItems]);

  const handleCleanupRangeChange = useCallback((range: ClipboardCleanupRange): void => {
    const now = Date.now();
    setCleanupRange(range);
    setSelectedIds(visibleItems.filter((item) => isItemInCleanupRange(item, range, now)).map((item) => item.id));
  }, [visibleItems]);

  const handleFilterChange = useCallback((filter: ClipboardHistoryFilter): void => {
    setActiveFilter(filter);
    setSelectedIds([]);
    if (expandedId !== null) {
      const expandedItem = items.find((item) => item.id === expandedId);
      if (expandedItem && !matchesClipboardFilter(expandedItem, filter)) {
        setExpandedId(null);
        setEditText('');
      }
    }
  }, [expandedId, items, setExpandedId, setEditText]);

  const handleRemoveSelected = useCallback((): void => {
    if (selectedIds.length === 0) return;
    const nextSelectedIds = new Set(selectedIds);
    setItems((prev) => prev.filter((item) => !nextSelectedIds.has(item.id)));
    setSelectedIds([]);
    setSelectionMode(false);
    setSelectionCollapsing(false);
    if (expandedId !== null && nextSelectedIds.has(expandedId)) {
      setExpandedId(null);
      setEditText('');
    }
  }, [selectedIds, expandedId, setItems, setExpandedId, setEditText]);

  const handleClearByRange = useCallback((): void => {
    const now = Date.now();
    const removedIds = new Set(items.filter((item) => isItemInCleanupRange(item, cleanupRange, now)).map((item) => item.id));
    if (removedIds.size === 0) return;
    setItems((prev) => prev.filter((item) => !removedIds.has(item.id)));
    setSelectedIds((prev) => prev.filter((id) => !removedIds.has(id)));
    setSelectionMode(false);
    setSelectionCollapsing(false);
    if (expandedId !== null && removedIds.has(expandedId)) {
      setExpandedId(null);
      setEditText('');
    }
  }, [items, cleanupRange, expandedId, setItems, setExpandedId, setEditText]);

  return {
    selectedIds, setSelectedIds, selectionMode, setSelectionMode,
    selectionCollapsing, setSelectionCollapsing, cleanupRange,
    activeFilter, setActiveFilter,
    selectedCount, selectedIdSet, visibleItems, visibleIdSet, allSelected,
    cleanupMatchedIdSet, cleanupMatchedCount,
    handleToggleSelectionMode, handleToggleSelect, handleToggleSelectAll,
    handleCleanupRangeChange, handleFilterChange,
    handleRemoveSelected, handleClearByRange,
  };
}
