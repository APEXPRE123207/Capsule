

/**
 * @file ClipboardHistoryTab.tsx
       
 */

import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useClipboardHistoryFeedback } from '../hooks/useClipboardHistoryFeedback';
import { useClipboardHistoryItems } from '../hooks/useClipboardHistoryItems';
import { useClipboardHistorySelection } from '../hooks/useClipboardHistorySelection';
import { buildClipboardHistoryExport, downloadTextFile, getClipboardHistoryExportFileName } from '../utils/clipboardHistoryUtils';
import { ClipboardHistoryBulkBar } from './ClipboardHistoryBulkBar';
import { ClipboardHistoryHeader } from './ClipboardHistoryHeader';
import { ClipboardHistoryItemRow } from './ClipboardHistoryItemRow';

export function ClipboardHistoryTab(): ReactElement {
  const { t } = useTranslation();

  const { copyFeedback, showCopyFeedback } = useClipboardHistoryFeedback();

  const {
    items, setItems, expandedId, setExpandedId,
    editText, setEditText, editTextareaRef, adjustTextareaHeight,
    handleToggleExpand, handleSaveEdit, handleCopy,
  } = useClipboardHistoryItems(showCopyFeedback);

  const {
    selectedIds, selectionMode, selectionCollapsing, cleanupRange,
    activeFilter, selectedCount, selectedIdSet, visibleItems, allSelected,
    cleanupMatchedCount, handleToggleSelectionMode,
    handleToggleSelect, handleToggleSelectAll,
    handleCleanupRangeChange, handleFilterChange,
    handleRemoveSelected, handleClearByRange,
  } = useClipboardHistorySelection(items, setItems, expandedId, setExpandedId, setEditText);

  const totalCount = items.length;
  const visibleCount = visibleItems.length;

  const countLabel = useMemo(
    () => activeFilter === 'all'
      ? t('clipboardHistoryTab.count', { defaultValue: '{{count}} items', count: totalCount })
      : t('clipboardHistoryTab.filteredCount', {
        defaultValue: '{{count}} / {{total}} items',
        count: visibleCount,
        total: totalCount,
      }),
    [activeFilter, t, totalCount, visibleCount],
  );

  const exportItems = useMemo(() => {
    if (!selectionMode || selectedIds.length === 0) return visibleItems;
    return visibleItems.filter((item) => selectedIdSet.has(item.id));
  }, [selectedIdSet, selectedIds.length, selectionMode, visibleItems]);
  const exportCount = exportItems.length;

  const handleClear = (): void => {
    setItems([]);
    setExpandedId(null);
    setEditText('');
  };

  const handleRemove = (id: number): void => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (expandedId === id) {
      setExpandedId(null);
      setEditText('');
    }
  };

  const handleExport = (): void => {
    if (exportItems.length === 0) return;
    try {
      const now = new Date();
      downloadTextFile(
        getClipboardHistoryExportFileName(now),
        buildClipboardHistoryExport(exportItems, now),
      );
      showCopyFeedback('success', t('clipboardHistoryTab.messages.exportSuccess', {
        defaultValue: 'Exported {{count}} clipboard records',
        count: exportItems.length,
      }));
    } catch {
      showCopyFeedback('error', t('clipboardHistoryTab.messages.exportFailed', { defaultValue: 'Export failed, please try again' }));
    }
  };

  return (
    <div className="clipboard-history">
      <ClipboardHistoryHeader
        totalCount={totalCount}
        visibleCount={visibleCount}
        activeFilter={activeFilter}
        exportCount={exportCount}
        selectionMode={selectionMode}
        selectedCount={selectedCount}
        countLabel={countLabel}
        onFilterChange={handleFilterChange}
        onClear={handleClear}
        onExport={handleExport}
        onToggleSelectionMode={handleToggleSelectionMode}
      />

      {selectionMode ? (
        <ClipboardHistoryBulkBar
          selectionCollapsing={selectionCollapsing}
          allSelected={allSelected}
          totalCount={totalCount}
          selectedCount={selectedCount}
          cleanupRange={cleanupRange}
          cleanupMatchedCount={cleanupMatchedCount}
          onToggleSelectAll={handleToggleSelectAll}
          onRemoveSelected={handleRemoveSelected}
          onCleanupRangeChange={handleCleanupRangeChange}
          onClearByRange={handleClearByRange}
        />
      ) : null}

      {copyFeedback ? (
        <div className={`clipboard-history-feedback clipboard-history-feedback--${copyFeedback.type}`} role="status" aria-live="polite">
          {copyFeedback.text}
        </div>
      ) : null}

      <div
        className="clipboard-history-list"
        onWheelCapture={(e) => {
          e.stopPropagation();
        }}
      >
        {items.length === 0 ? (
          <div className="clipboard-history-empty">
            {t('clipboardHistoryTab.empty', { defaultValue: 'No records yet. Copy some text and it will appear here.' })}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="clipboard-history-empty">
            {t('clipboardHistoryTab.emptyFiltered', { defaultValue: 'No records under the current type.' })}
          </div>
        ) : visibleItems.map((item) => (
          <ClipboardHistoryItemRow
            key={item.id}
            item={item}
            expanded={expandedId === item.id}
            selected={selectedIdSet.has(item.id)}
            selectionMode={selectionMode}
            selectionCollapsing={selectionCollapsing}
            editText={editText}
            editTextareaRef={editTextareaRef}
            onToggleSelect={handleToggleSelect}
            onCopy={handleCopy}
            onToggleExpand={handleToggleExpand}
            onEditTextChange={setEditText}
            onEditTextareaRef={adjustTextareaHeight}
            onSaveEdit={handleSaveEdit}
            onRemove={handleRemove}
          />
        ))}
      </div>
    </div>
  );
}
