

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClipboardHistoryHeaderProps } from '../types/clipboardHistoryTypes';
import { CLIPBOARD_HISTORY_FILTER_DEFAULT_LABELS, CLIPBOARD_HISTORY_FILTER_LABEL_KEYS, CLIPBOARD_HISTORY_FILTERS } from '../types/clipboardHistoryTypes';

export function ClipboardHistoryHeader({
  totalCount,
  activeFilter,
  exportCount,
  selectionMode,
  selectedCount,
  countLabel,
  onFilterChange,
  onClear,
  onExport,
  onToggleSelectionMode,
}: ClipboardHistoryHeaderProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="clipboard-history-header">
      <span className="clipboard-history-title">{t('clipboardHistoryTab.title', { defaultValue: 'Clipboard History' })}</span>
      <div className="clipboard-history-header-right">
        <span className="clipboard-history-count">{countLabel}</span>
        <div className="clipboard-history-filter-bar" aria-label={t('clipboardHistoryTab.filters.aria', { defaultValue: 'Clipboard type filter' })}>
          {CLIPBOARD_HISTORY_FILTERS.map((filter) => (
            <button
              key={filter}
              className={`clipboard-history-filter${activeFilter === filter ? ' clipboard-history-filter--active' : ''}`}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => onFilterChange(filter)}
            >
              {t(CLIPBOARD_HISTORY_FILTER_LABEL_KEYS[filter], {
                defaultValue: CLIPBOARD_HISTORY_FILTER_DEFAULT_LABELS[filter],
              })}
            </button>
          ))}
        </div>
        <button
          className="clipboard-history-clear"
          type="button"
          onClick={onClear}
          disabled={totalCount === 0}
        >
          {t('clipboardHistoryTab.actions.clear', { defaultValue: 'Clear' })}
        </button>
        <button
          className="clipboard-history-export"
          type="button"
          onClick={onExport}
          disabled={exportCount === 0}
          title={selectionMode && selectedCount > 0
            ? t('clipboardHistoryTab.actions.exportSelectedTitle', { defaultValue: 'Export selected records' })
            : t('clipboardHistoryTab.actions.exportAllTitle', { defaultValue: 'Export all records' })}
        >
          {t('clipboardHistoryTab.actions.export', { defaultValue: 'Export' })}
          {selectionMode && selectedCount > 0 ? ` (${selectedCount})` : ''}
        </button>
        <button
          className={`clipboard-history-select-toggle${selectionMode ? ' clipboard-history-select-toggle--active' : ''}`}
          type="button"
          onClick={onToggleSelectionMode}
          disabled={totalCount === 0}
        >
          {selectionMode
            ? t('clipboardHistoryTab.actions.cancelSelect', { defaultValue: 'Cancel' })
            : t('clipboardHistoryTab.actions.select', { defaultValue: 'Select' })}
        </button>
      </div>
    </div>
  );
}
