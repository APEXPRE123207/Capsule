

/**
 * @file AlbumTab.tsx
       
 */

import { useEffect, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_EXTS } from '../config/albumConfig';
import { useAlbumItems } from '../hooks/useAlbumItems';
import { useAlbumViewer } from '../hooks/useAlbumViewer';
import { useAlbumViewerActions } from '../hooks/useAlbumViewerActions';
import { useAlbumSelection } from '../hooks/useAlbumSelection';
import { useAlbumGridConfig } from '../hooks/useAlbumGridConfig';
import { useAlbumDrag } from '../hooks/useAlbumDrag';
import { AlbumHeader } from './AlbumHeader';
import { AlbumOverview } from './AlbumOverview';
import { AlbumViewer } from './AlbumViewer';
import { AlbumSelectionBar } from './AlbumSelectionBar';

export function AlbumTab(): ReactElement {
  const { t } = useTranslation();

  const {
    items, loaded, metaCache, statusMessage, setStatusMessage,
    fileInputRef, gridVideoRefs, initColumns, initSortMode, initGroupMode,
    loadExifIfNeeded, loadFullImage, releaseFullImage, handleAddFiles, handleRemove, handleRemoveSelected,
    handleThumbMouseEnter, handleThumbMouseLeave,
    handleFileInputChange, handlePickFiles, setVisibleItems, setDurationScanEnabled,
  } = useAlbumItems();

  const {
    columns, sortMode, filterMode, groupMode, filteredItems, groupedItems,
    handleColumnsChange, handleSortChange, handleFilterModeChange, handleGroupModeChange,
  } = useAlbumGridConfig(items, metaCache, loaded, initColumns, initSortMode, initGroupMode);

  const viewer = useAlbumViewer(items, filteredItems, metaCache, loadExifIfNeeded, loadFullImage);
  const { activeId, setActiveId } = viewer;

  useEffect(() => releaseFullImage, [activeId, releaseFullImage]);
  useEffect(() => { if (viewer.activeItem) setVisibleItems([viewer.activeItem]); }, [viewer.activeItem, setVisibleItems]);
  useEffect(() => { setDurationScanEnabled(sortMode === 'durationAsc' || sortMode === 'durationDesc'); }, [sortMode, setDurationScanEnabled]);

  const { handleOpenInExplorer, handleSaveAs, handleSetAsIslandBackground, handleOriginalZoom } =
    useAlbumViewerActions(viewer.activeMeta, setStatusMessage, viewer.handleResetZoom);

  const {
    selectedIds, selectMode, selectedCount, allVisibleSelected,
    handleToggleItemSelection, handleSelectAllVisible, handleClearSelection, handleToggleSelectMode,
    handleRemoveSelectedItems,
  } = useAlbumSelection(items, filteredItems, activeId, setActiveId, handleRemoveSelected);

  const { dragOverPage, handleDragOver, handleDragLeave, handleDrop } = useAlbumDrag(handleAddFiles);

  return (
    <div
      className={`album-tab${dragOverPage ? ' album-tab--drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AlbumHeader
        totalCount={items.length}
        sortMode={sortMode}
        filterMode={filterMode}
        groupMode={groupMode}
        columns={columns}
        selectMode={selectMode}
        filteredCount={filteredItems.length}
        onSortChange={handleSortChange}
        onFilterModeChange={handleFilterModeChange}
        onGroupModeChange={handleGroupModeChange}
        onColumnsChange={handleColumnsChange}
        onPickFiles={handlePickFiles}
        onToggleSelectMode={handleToggleSelectMode}
      />

      {statusMessage ? <div className="album-status">{statusMessage}</div> : null}

      <input
        ref={fileInputRef}
        className="album-file-input"
        type="file"
        accept={SUPPORTED_EXTS.map((e) => `.${e}`).join(',')}
        multiple
        onChange={handleFileInputChange}
      />

      {activeId === null ? (
        <AlbumOverview
          onVisibleItemsChange={setVisibleItems}
          totalCount={items.length}
          filteredCount={filteredItems.length}
          columns={columns}
          groupMode={groupMode}
          groupedItems={groupedItems}
          metaCache={metaCache}
          selectedIds={selectedIds}
          selectMode={selectMode}
          onToggleSelection={handleToggleItemSelection}
          onOpen={viewer.handleOpenItem}
          onRemove={handleRemove}
          onMouseEnter={handleThumbMouseEnter}
          onMouseLeave={handleThumbMouseLeave}
          gridVideoRefs={gridVideoRefs}
          onPickFiles={handlePickFiles}
        />
      ) : (
        <AlbumViewer
          viewer={viewer}
          filteredCount={filteredItems.length}
          onBack={() => setActiveId(null)}
          onOriginalZoom={handleOriginalZoom}
          onOpenInExplorer={handleOpenInExplorer}
          onSaveAs={handleSaveAs}
          onSetAsIslandBackground={handleSetAsIslandBackground}
        />
      )}

      <AlbumSelectionBar
        selectMode={selectMode}
        selectedCount={selectedCount}
        filteredCount={filteredItems.length}
        allVisibleSelected={allVisibleSelected}
        onSelectAllVisible={handleSelectAllVisible}
        onClearSelection={handleClearSelection}
        onRemoveSelected={handleRemoveSelectedItems}
        onToggleSelectMode={handleToggleSelectMode}
      />

      {dragOverPage ? (
        <div className="album-drop-mask" aria-hidden="true">
          <span className="album-drop-mask-text">{t('albumTab.dropHint')}</span>
        </div>
      ) : null}
    </div>
  );
}
