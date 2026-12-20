

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AlbumSelectionBarProps } from '../types/albumTypes';

export function AlbumSelectionBar({
  selectMode, selectedCount, filteredCount, allVisibleSelected,
  onSelectAllVisible, onClearSelection, onRemoveSelected, onToggleSelectMode,
}: AlbumSelectionBarProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className={`album-selection-bar${selectMode ? ' album-selection-bar--open' : ''}`} aria-hidden={!selectMode}>
      <span className="album-selection-bar-count">
        {selectedCount > 0
          ? t('albumTab.selection.selectedCount', { count: selectedCount })
          : t('albumTab.selection.hint')}
      </span>
      <button
        className="album-selection-bar-btn"
        type="button"
        onClick={onSelectAllVisible}
        disabled={filteredCount === 0}
        tabIndex={selectMode ? 0 : -1}
      >
        {allVisibleSelected ? t('albumTab.actions.unselectAllVisible') : t('albumTab.actions.selectAllVisible')}
      </button>
      <button
        className="album-selection-bar-btn"
        type="button"
        onClick={onClearSelection}
        disabled={selectedCount === 0}
        tabIndex={selectMode ? 0 : -1}
      >
        {t('albumTab.actions.clearSelection')}
      </button>
      <button
        className="album-selection-bar-btn album-selection-bar-btn--danger"
        type="button"
        onClick={onRemoveSelected}
        disabled={selectedCount === 0}
        tabIndex={selectMode ? 0 : -1}
      >
        {t('albumTab.actions.removeSelected')}
      </button>
      <button
        className="album-selection-bar-btn"
        type="button"
        onClick={onToggleSelectMode}
        tabIndex={selectMode ? 0 : -1}
      >
        {t('albumTab.actions.cancelSelect')}
      </button>
    </div>
  );
}
