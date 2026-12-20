

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClipboardHistoryBulkBarProps, ClipboardCleanupRange } from '../types/clipboardHistoryTypes';

export function ClipboardHistoryBulkBar({
  selectionCollapsing,
  allSelected,
  totalCount,
  selectedCount,
  cleanupRange,
  cleanupMatchedCount,
  onToggleSelectAll,
  onRemoveSelected,
  onCleanupRangeChange,
  onClearByRange,
}: ClipboardHistoryBulkBarProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className={`clipboard-history-bulk-bar${selectionCollapsing ? ' clipboard-history-bulk-bar--collapsing' : ''}`}>
      <label className="clipboard-history-select-all">
        <input
          type="checkbox"
          checked={allSelected}
          disabled={totalCount === 0}
          onChange={onToggleSelectAll}
        />
        <span>{t('clipboardHistoryTab.actions.selectAll', { defaultValue: 'Select all' })}</span>
      </label>
      <button
        className="clipboard-history-bulk-delete"
        type="button"
        onClick={onRemoveSelected}
        disabled={selectedCount === 0}
      >
        {t('clipboardHistoryTab.actions.deleteSelected', { defaultValue: 'Delete selected' })}
        {selectedCount > 0 ? ` (${selectedCount})` : ''}
      </button>
      <select
        className="clipboard-history-range-select"
        value={cleanupRange}
        onChange={(e) => onCleanupRangeChange(e.target.value as ClipboardCleanupRange)}
        aria-label={t('clipboardHistoryTab.actions.rangeAria', { defaultValue: 'Select cleanup time range' })}
      >
        <option value="lastHour">{t('clipboardHistoryTab.ranges.lastHour', { defaultValue: 'Last hour' })}</option>
        <option value="today">{t('clipboardHistoryTab.ranges.today', { defaultValue: 'Today' })}</option>
        <option value="last7Days">{t('clipboardHistoryTab.ranges.last7Days', { defaultValue: 'Last 7 days' })}</option>
        <option value="last30Days">{t('clipboardHistoryTab.ranges.last30Days', { defaultValue: 'Last 30 days' })}</option>
        <option value="olderThan30Days">{t('clipboardHistoryTab.ranges.olderThan30Days', { defaultValue: 'Older than 30 days' })}</option>
      </select>
      <button
        className="clipboard-history-range-clear"
        type="button"
        onClick={onClearByRange}
        disabled={cleanupMatchedCount === 0}
      >
        {t('clipboardHistoryTab.actions.clearRange', { defaultValue: 'Clear range' })}
        {cleanupMatchedCount > 0 ? ` (${cleanupMatchedCount})` : ''}
      </button>
    </div>
  );
}
