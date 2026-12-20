

/**
 * @file UrlFavoritesItem.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { getWebsiteFaviconUrl } from '../../../../../../api/site/siteMetaApi';
import type { UrlFavoritesItemProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesItem({
  item,
  isExpanded,
  isFocused,
  isDragOver,
  isDragging,
  editUrlInput,
  setEditUrlInput,
  editNoteInput,
  setEditNoteInput,
  editFolderInput,
  setEditFolderInput,
  onToggleExpand,
  onOpen,
  onSaveEdit,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  dragMovedRef,
}: UrlFavoritesItemProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div
      className={`url-favorites-item${isFocused ? ' url-favorites-item--focused' : ''}${isDragOver ? ' url-favorites-item--drag-over' : ''}${isDragging ? ' url-favorites-item--dragging' : ''}`}
      data-url-favorite-id={item.id}
      onDragOver={(e) => onDragOver(e, item.id)}
      onDrop={(e) => onDrop(e, item.id)}
    >
      <button
        className="url-favorites-summary"
        type="button"
        draggable
        onDragStart={(e) => onDragStart(e, item.id)}
        onDragEnd={onDragEnd}
        onClick={() => {
          if (dragMovedRef.current) return;
          onToggleExpand(item);
        }}
        title={item.url}
      >
        <img className="url-favorites-favicon" src={getWebsiteFaviconUrl(item.url)} alt="" aria-hidden="true" onError={(e) => { (e.target as HTMLImageElement).src = SvgIcon.LINK; }} />
        <span
          className="url-favorites-site-name"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpen(item.url);
          }}
          title={t('urlFavoritesTab.openWebsiteTitle', { defaultValue: 'Click to open website' })}
        >
          {item.title && item.title !== item.url ? item.title : t('urlFavoritesTab.resolvingTitle', { defaultValue: 'Resolving website title…' })}
        </span>
        <span className="url-favorites-note" title={item.note || t('urlFavoritesTab.noNote', { defaultValue: 'No note' })}>{item.note || t('urlFavoritesTab.noNote', { defaultValue: 'No note' })}</span>
        <span className="url-favorites-folder-label" title={item.folder || t('urlFavoritesTab.folders.uncategorized', { defaultValue: 'Uncategorized' })}>
          {item.folder || t('urlFavoritesTab.folders.uncategorized', { defaultValue: 'Uncategorized' })}
        </span>
        <span className="url-favorites-expand-indicator">
          {isExpanded
            ? t('urlFavoritesTab.actions.collapse', { defaultValue: 'Collapse' })
            : t('urlFavoritesTab.actions.expand', { defaultValue: 'Expand' })}
        </span>
      </button>

      <div className={`url-favorites-editor-wrapper${isExpanded ? ' url-favorites-editor-wrapper--open' : ''}`}>
        <div className="url-favorites-editor-inner">
          <div className="url-favorites-editor">
            <div className="url-favorites-editor-row">
              <span className="url-favorites-editor-label">{t('urlFavoritesTab.editor.urlLabel', { defaultValue: 'URL' })}</span>
              <input
                className="url-favorites-url-input"
                type="text"
                value={editUrlInput}
                onChange={(e) => setEditUrlInput(e.target.value)}
                placeholder={t('urlFavoritesTab.editor.urlPlaceholder', { defaultValue: 'Edit URL' })}
              />
            </div>
            <div className="url-favorites-editor-row">
              <span className="url-favorites-editor-label">{t('urlFavoritesTab.editor.noteLabel', { defaultValue: 'Note' })}</span>
              <input
                className="url-favorites-note-input"
                type="text"
                value={editNoteInput}
                onChange={(e) => setEditNoteInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onSaveEdit(item.id);
                  }
                }}
                placeholder={t('urlFavoritesTab.editor.notePlaceholder', { defaultValue: 'Enter note' })}
              />
            </div>
            <div className="url-favorites-editor-row">
              <span className="url-favorites-editor-label">{t('urlFavoritesTab.editor.folderLabel', { defaultValue: 'Folder' })}</span>
              <input
                className="url-favorites-folder-edit-input"
                type="text"
                value={editFolderInput}
                onChange={(e) => setEditFolderInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onSaveEdit(item.id);
                  }
                }}
                placeholder={t('urlFavoritesTab.editor.folderPlaceholder', { defaultValue: 'Enter folder name, leave empty for uncategorized' })}
                list="url-favorites-folder-options"
              />
            </div>
            <div className="url-favorites-editor-actions">
              <button className="url-favorites-save" type="button" onClick={() => onSaveEdit(item.id)}>
                {t('urlFavoritesTab.actions.save', { defaultValue: 'Save' })}
              </button>
              <button
                className="url-favorites-remove"
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={t('urlFavoritesTab.actions.removeAria', { defaultValue: 'Remove URL favorite' })}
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
