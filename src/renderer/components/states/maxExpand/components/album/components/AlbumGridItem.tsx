

import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import type { AlbumGridItemProps } from '../types/albumTypes';
import { formatDuration } from '../utils/albumUtils';

function AlbumControlIcon({ src }: { src: string }): ReactElement {
  return <img className="album-svg-icon-img" src={src} alt="" aria-hidden="true" draggable={false} />;
}

export function AlbumGridItem({
  item, meta, selected, selectMode,
  onToggleSelection, onOpen, onRemove,
  onMouseEnter, onMouseLeave, gridVideoRefs,
}: AlbumGridItemProps): ReactElement {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || item.mediaType !== 'video') return;
    const observer = new IntersectionObserver(([entry]) => {
      setPreviewVisible(entry.isIntersecting);
    }, { rootMargin: '120px' });
    observer.observe(container);
    return () => observer.disconnect();
  }, [item.mediaType]);

  const setVideoRef = useCallback((element: HTMLVideoElement | null): void => {
    const previous = gridVideoRefs.current[item.id];
    if (previous && previous !== element) {
      previous.pause();
      previous.removeAttribute('src');
      previous.load();
    }
    if (element) gridVideoRefs.current[item.id] = element;
    else delete gridVideoRefs.current[item.id];
  }, [gridVideoRefs, item.id]);

  return (
    <div ref={containerRef} className={`album-grid-item${selected ? ' album-grid-item--selected' : ''}${selectMode ? ' album-grid-item--selectable' : ''}`}>
      <label className="album-selection-check" title={t('albumTab.selection.toggle', { name: item.name })}>
        <input
          className="album-selection-input"
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelection(item.id)}
          aria-label={t('albumTab.selection.toggle', { name: item.name })}
        />
      </label>
      <button
        className="album-thumb"
        type="button"
        onClick={() => (selectMode ? onToggleSelection(item.id) : onOpen(item))}
        onMouseEnter={() => onMouseEnter(item)}
        onMouseLeave={() => onMouseLeave(item)}
        title={item.name}
      >
        {item.mediaType === 'video' ? (
          meta?.videoUrl ? (
            <>
              {previewVisible && <video
                className="album-thumb-video"
                src={meta.videoUrl}
                muted
                loop
                playsInline
                preload="metadata"
                ref={setVideoRef}
              />}
              <span className="album-thumb-badge">{formatDuration(meta?.durationSec)}</span>
            </>
          ) : meta?.loadFailed ? (
            <span className="album-thumb-fallback">{t('albumTab.thumb.failed')}</span>
          ) : (
            <span className="album-thumb-fallback">{t('albumTab.thumb.loading')}</span>
          )
        ) : meta?.thumbnailUrl ? (
          <img className="album-thumb-img" src={meta.thumbnailUrl} alt={item.name} loading="lazy" />
        ) : meta?.loadFailed ? (
          <span className="album-thumb-fallback">{t('albumTab.thumb.failed')}</span>
        ) : (
          <span className="album-thumb-fallback">{t('albumTab.thumb.loading')}</span>
        )}
      </button>
      <div className="album-grid-meta">
        <span className="album-grid-name" title={item.name}>{item.name}</span>
        <button
          className="album-grid-remove"
          type="button"
          onClick={() => onRemove(item.id)}
          title={t('albumTab.actions.remove')}
          aria-label={t('albumTab.actions.removeAria', { name: item.name })}
        >
          <AlbumControlIcon src={SvgIcon.DELETE} />
        </button>
      </div>
    </div>
  );
}
