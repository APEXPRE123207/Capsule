

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import type { ClipboardHistoryItemRowProps } from '../types/clipboardHistoryTypes';
import { getPreviewText } from '../utils/clipboardHistoryUtils';

export function ClipboardHistoryItemRow({
  item,
  expanded,
  selected,
  selectionMode,
  selectionCollapsing,
  editText,
  editTextareaRef,
  onToggleSelect,
  onCopy,
  onToggleExpand,
  onEditTextChange,
  onEditTextareaRef,
  onSaveEdit,
  onRemove,
}: ClipboardHistoryItemRowProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className={`clipboard-history-item${selectionMode && !selectionCollapsing && selected ? ' clipboard-history-item--selected' : ''}`}>
      <div className={`clipboard-history-summary-row${selectionMode ? ' clipboard-history-summary-row--selecting' : ''}${selectionCollapsing ? ' clipboard-history-summary-row--collapsing' : ''}`}>
        {selectionMode ? (
          <label className="clipboard-history-item-check">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(item.id)}
              aria-label={t('clipboardHistoryTab.actions.selectItemAria', { defaultValue: 'Select this clipboard record' })}
            />
          </label>
        ) : null}
        <button
          className="clipboard-history-copy"
          type="button"
          onClick={() => onCopy(item)}
          aria-label={t('clipboardHistoryTab.actions.copyAria', { defaultValue: 'Copy this record to clipboard' })}
          title={t('clipboardHistoryTab.actions.copyTitle', { defaultValue: 'Copy to clipboard' })}
        >
          <img src={SvgIcon.COPY} alt="" aria-hidden="true" />
        </button>
        <button
          className="clipboard-history-summary"
          type="button"
          onClick={() => onToggleExpand(item)}
          title={item.text}
        >
          <span className="clipboard-history-preview">{getPreviewText(item.text)}</span>
          <span className="clipboard-history-time">{new Date(item.createdAt).toLocaleString()}</span>
          <span className="clipboard-history-expand-indicator">
            {expanded
              ? t('clipboardHistoryTab.actions.collapse', { defaultValue: 'Collapse' })
              : t('clipboardHistoryTab.actions.expand', { defaultValue: 'Expand' })}
          </span>
        </button>
      </div>

      <div className={`clipboard-history-detail-wrapper${expanded ? ' clipboard-history-detail-wrapper--expanded' : ''}`}>
        <div className="clipboard-history-detail-inner">
          <div className="clipboard-history-detail">
            <textarea
              className="clipboard-history-content"
              value={editText}
              ref={editTextareaRef}
              onChange={(e) => {
                onEditTextChange(e.target.value);
                onEditTextareaRef(e.currentTarget);
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  onSaveEdit(item.id);
                }
              }}
            />
            <div className="clipboard-history-actions">
              <button
                className="clipboard-history-save"
                type="button"
                onClick={() => onSaveEdit(item.id)}
                disabled={!editText.trim()}
              >
                {t('clipboardHistoryTab.actions.save', { defaultValue: 'Save' })}
              </button>
              <button
                className="clipboard-history-remove"
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={t('clipboardHistoryTab.actions.removeAria', { defaultValue: 'Remove this clipboard record' })}
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
