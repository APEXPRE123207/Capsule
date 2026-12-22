

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { UrlFavoritesFolderPanelProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesFolderPanel({
  folderToolsOpen,
  folders,
  activeFolder,
  setActiveFolder,
  newFolderInput,
  setNewFolderInput,
  onCreateFolder,
  onClearFolder,
}: UrlFavoritesFolderPanelProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div
      id="url-favorites-folder-panel"
      className={`url-favorites-folder-bar${folderToolsOpen ? ' url-favorites-folder-bar--open' : ''}`}
    >
      <datalist id="url-favorites-folder-options">
        {folders.map((folder) => <option key={folder} value={folder} />)}
      </datalist>
      <button
        className={`url-favorites-folder-chip${activeFolder === '' ? ' url-favorites-folder-chip--active' : ''}`}
        type="button"
        onClick={() => setActiveFolder('')}
      >
        {t('urlFavoritesTab.folders.all', { defaultValue: 'All' })}
      </button>
      {folders.map((folder) => (
        <button
          key={folder}
          className={`url-favorites-folder-chip${activeFolder === folder ? ' url-favorites-folder-chip--active' : ''}`}
          type="button"
          onClick={() => setActiveFolder(folder)}
          title={folder}
        >
          {folder}
        </button>
      ))}
      <input
        className="url-favorites-folder-input"
        type="text"
        value={newFolderInput}
        onChange={(e) => setNewFolderInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onCreateFolder();
          }
        }}
        placeholder={t('urlFavoritesTab.folders.newPlaceholder', { defaultValue: 'New folder' })}
      />
      <button className="url-favorites-folder-add" type="button" onClick={onCreateFolder}>
        {t('urlFavoritesTab.folders.create', { defaultValue: 'Create' })}
      </button>
      {activeFolder ? (
        <button className="url-favorites-folder-clear" type="button" onClick={() => onClearFolder(activeFolder)}>
          {t('urlFavoritesTab.folders.clearCurrent', { defaultValue: 'Clear current folder' })}
        </button>
      ) : null}
    </div>
  );
}
