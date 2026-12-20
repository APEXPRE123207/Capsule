

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { UrlFavoritesInputBarProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesInputBar({
  urlInput,
  setUrlInput,
  placeholder,
  onAdd,
  folderToolsOpen,
  onToggleFolderTools,
  importExportOpen,
  onToggleImportExport,
}: UrlFavoritesInputBarProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="url-favorites-input-bar">
      <input
        className="url-favorites-input"
        type="text"
        placeholder={placeholder}
        value={urlInput}
        onChange={(e) => setUrlInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onAdd();
          }
        }}
      />
      <button className="url-favorites-add" type="button" onClick={onAdd}>
        {t('urlFavoritesTab.actions.add', { defaultValue: 'Add' })}
      </button>
      <button
        className={`url-favorites-tool-toggle${folderToolsOpen ? ' url-favorites-tool-toggle--active' : ''}`}
        type="button"
        onClick={onToggleFolderTools}
        aria-expanded={folderToolsOpen}
        aria-controls="url-favorites-folder-panel"
      >
        {t('urlFavoritesTab.actions.manageFolders', { defaultValue: 'Groups' })}
      </button>
      <button
        className={`url-favorites-manage${importExportOpen ? ' url-favorites-manage--active' : ''}`}
        type="button"
        onClick={onToggleImportExport}
        aria-expanded={importExportOpen}
        aria-controls="url-favorites-import-export-panel"
      >
        {t('urlFavoritesTab.actions.manageImportExport', { defaultValue: 'Import / Export' })}
      </button>
    </div>
  );
}
