

import { useEffect, type ReactElement } from 'react';
import { useAlbumVirtualGrid } from '../hooks/useAlbumVirtualGrid';
import { useTranslation } from 'react-i18next';
import type { AlbumOverviewProps } from '../types/albumTypes';
import { AlbumGridItem } from './AlbumGridItem';

export function AlbumOverview({
  totalCount, filteredCount, columns, groupMode, groupedItems,
  metaCache, selectedIds, selectMode,
  onToggleSelection, onOpen, onRemove, onMouseEnter, onMouseLeave,
  gridVideoRefs, onPickFiles, onVisibleItemsChange,
}: AlbumOverviewProps): ReactElement {
  const { t } = useTranslation();
  const grid = useAlbumVirtualGrid(groupedItems, columns, groupMode);
  useEffect(() => { onVisibleItemsChange?.(grid.visibleItems); }, [grid.visibleItems, onVisibleItemsChange]);
  useEffect(() => () => onVisibleItemsChange?.([]), [onVisibleItemsChange]);

  return (
    <div
      className="album-overview"
      style={{ ['--album-columns' as string]: String(columns) } as React.CSSProperties}
    >
      {totalCount === 0 ? (
        <div className="album-empty">
          <div className="album-empty-title">{t('albumTab.empty.title')}</div>
          <div className="album-empty-desc">{t('albumTab.empty.desc')}</div>
          <button className="album-primary-btn" type="button" onClick={onPickFiles}>
            {t('albumTab.actions.add')}
          </button>
        </div>
      ) : filteredCount === 0 ? (
        <div className="album-empty">
          <div className="album-empty-title">{t('albumTab.empty.filteredTitle')}</div>
          <div className="album-empty-desc">{t('albumTab.empty.filteredDesc')}</div>
        </div>
      ) : (
        <div ref={grid.scrollRef} className="album-group-list" onScroll={grid.onScroll} onWheelCapture={(event) => event.stopPropagation()}>
          <div style={{ position: 'relative', height: grid.totalHeight, flex: 'none' }}>
            {grid.visibleGroups.map(({ group, top, height, headerHeight, items, paddingTop, paddingBottom }) => (
              <section key={group.key} className="album-group-section" style={{ position: 'absolute', top, height, width: '100%' }}>
                {groupMode !== 'none' ? (
                  <div className="album-group-header" style={{ height: headerHeight, flexShrink: 0 }}>
                    <div className="album-group-title-wrap">
                      <span className="album-group-title" title={group.subtitle || group.title}>{group.title}</span>
                      {group.subtitle ? <span className="album-group-subtitle" title={group.subtitle}>{group.subtitle}</span> : null}
                    </div>
                    <span className="album-group-count">
                      {t('albumTab.group.count', { count: group.items.length })}
                    </span>
                  </div>
                ) : null}
                <div className="album-grid" style={{ paddingTop, paddingBottom, gridAutoRows: grid.rowHeight, flexShrink: 0 }}>
                  {items.map((item) => (
                    <AlbumGridItem
                      key={item.id}
                      item={item}
                      meta={metaCache[item.id]}
                      selected={selectedIds.has(item.id)}
                      selectMode={selectMode}
                      onToggleSelection={onToggleSelection}
                      onOpen={onOpen}
                      onRemove={onRemove}
                      onMouseEnter={onMouseEnter}
                      onMouseLeave={onMouseLeave}
                      gridVideoRefs={gridVideoRefs}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
