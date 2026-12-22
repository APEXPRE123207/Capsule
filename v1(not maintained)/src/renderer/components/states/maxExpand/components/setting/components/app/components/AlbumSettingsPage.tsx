

/**
 * @file AlbumSettingsPage.tsx
       
 */

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

type AlbumOrderMode = 'sequential' | 'random';
type AlbumMediaFilter = 'all' | 'image' | 'video';
type AlbumCardClickBehavior = 'open-album' | 'none';

interface OverviewAlbumCardConfig {
  intervalMs: number;
  autoRotate: boolean;
  orderMode: AlbumOrderMode;
  mediaFilter: AlbumMediaFilter;
  clickBehavior: AlbumCardClickBehavior;
  videoAutoPlay: boolean;
  videoMuted: boolean;
}

const OVERVIEW_ALBUM_CONFIG_STORE_KEY = 'overview-album-config';

const DEFAULT_OVERVIEW_ALBUM_CARD_CONFIG: OverviewAlbumCardConfig = {
  intervalMs: 5000,
  autoRotate: true,
  orderMode: 'sequential',
  mediaFilter: 'all',
  clickBehavior: 'open-album',
  videoAutoPlay: true,
  videoMuted: true,
};

function normalizeOverviewAlbumCardConfig(value: unknown): OverviewAlbumCardConfig {
  const row = (value ?? {}) as Partial<OverviewAlbumCardConfig>;
  const intervalMs = row.intervalMs === 3000 || row.intervalMs === 5000 || row.intervalMs === 8000
    ? row.intervalMs
    : DEFAULT_OVERVIEW_ALBUM_CARD_CONFIG.intervalMs;
  const orderMode = row.orderMode === 'random' ? 'random' : 'sequential';
  const mediaFilter = row.mediaFilter === 'image' || row.mediaFilter === 'video' ? row.mediaFilter : 'all';
  const clickBehavior = row.clickBehavior === 'none' ? 'none' : 'open-album';

  return {
    intervalMs,
    autoRotate: row.autoRotate !== false,
    orderMode,
    mediaFilter,
    clickBehavior,
    videoAutoPlay: row.videoAutoPlay !== false,
    videoMuted: row.videoMuted !== false,
  };
}

export function AlbumSettingsPage(): ReactElement {
  const { t } = useTranslation();
  const [config, setConfig] = useState<OverviewAlbumCardConfig>(DEFAULT_OVERVIEW_ALBUM_CARD_CONFIG);

  useEffect(() => {
    let cancelled = false;

    window.api.storeRead(OVERVIEW_ALBUM_CONFIG_STORE_KEY).then((value) => {
      if (cancelled) return;
      setConfig(normalizeOverviewAlbumCardConfig(value));
    }).catch(() => {
      if (cancelled) return;
      setConfig(DEFAULT_OVERVIEW_ALBUM_CARD_CONFIG);
    });

    const unsub = window.api.onSettingsChanged((channel, value) => {
      if (cancelled) return;
      if (channel !== `store:${OVERVIEW_ALBUM_CONFIG_STORE_KEY}`) return;
      setConfig(normalizeOverviewAlbumCardConfig(value));
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const updateConfig = (patch: Partial<OverviewAlbumCardConfig>): void => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      window.api.storeWrite(OVERVIEW_ALBUM_CONFIG_STORE_KEY, next).catch(() => { });
      return next;
    });
  };

  return (
    <div className="max-expand-settings-section settings-album-page-panel">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.album.carouselTitle', { defaultValue: 'Album Carousel Mode' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.album.carouselHint', { defaultValue: 'Configure overview album card order, interval, media filter, and click behavior' })}</div>
          </div>

          <div className="settings-card-inline-row">
            <span className="settings-layout-control-label">{t('settings.app.album.intervalLabel', { defaultValue: 'Carousel interval' })}</span>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-interval"
                checked={config.intervalMs === 3000}
                onChange={() => {
                  updateConfig({ intervalMs: 3000 });
                }}
              />
              {t('settings.app.album.interval3s', { defaultValue: '3s' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-interval"
                checked={config.intervalMs === 5000}
                onChange={() => {
                  updateConfig({ intervalMs: 5000 });
                }}
              />
              {t('settings.app.album.interval5s', { defaultValue: '5s' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-interval"
                checked={config.intervalMs === 8000}
                onChange={() => {
                  updateConfig({ intervalMs: 8000 });
                }}
              />
              {t('settings.app.album.interval8s', { defaultValue: '8s' })}
            </label>
          </div>

          <div className="settings-card-inline-row">
            <span className="settings-layout-control-label">{t('settings.app.album.orderLabel', { defaultValue: 'Carousel order' })}</span>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-order-mode"
                checked={config.orderMode === 'sequential'}
                onChange={() => {
                  updateConfig({ orderMode: 'sequential' });
                }}
              />
              {t('settings.app.album.orderSequential', { defaultValue: 'Sequential' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-order-mode"
                checked={config.orderMode === 'random'}
                onChange={() => {
                  updateConfig({ orderMode: 'random' });
                }}
              />
              {t('settings.app.album.orderRandom', { defaultValue: 'Random' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.album.filterLabel', { defaultValue: 'Media filter' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.album.filterHint', { defaultValue: 'Choose which media types are included in overview album card rotation' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-media-filter"
                checked={config.mediaFilter === 'all'}
                onChange={() => {
                  updateConfig({ mediaFilter: 'all' });
                }}
              />
              {t('settings.app.album.filterAll', { defaultValue: 'All' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-media-filter"
                checked={config.mediaFilter === 'image'}
                onChange={() => {
                  updateConfig({ mediaFilter: 'image' });
                }}
              />
              {t('settings.app.album.filterImage', { defaultValue: 'Images only' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-media-filter"
                checked={config.mediaFilter === 'video'}
                onChange={() => {
                  updateConfig({ mediaFilter: 'video' });
                }}
              />
              {t('settings.app.album.filterVideo', { defaultValue: 'Videos only' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.album.clickBehaviorLabel', { defaultValue: 'Card click behavior' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.album.clickBehaviorHint', { defaultValue: 'Configure what happens when clicking the overview album card' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-click-behavior"
                checked={config.clickBehavior === 'open-album'}
                onChange={() => {
                  updateConfig({ clickBehavior: 'open-album' });
                }}
              />
              {t('settings.app.album.clickBehaviorOpen', { defaultValue: 'Open album page' })}
            </label>
            <label className="settings-card-check">
              <input
                type="radio"
                name="album-click-behavior"
                checked={config.clickBehavior === 'none'}
                onChange={() => {
                  updateConfig({ clickBehavior: 'none' });
                }}
              />
              {t('settings.app.album.clickBehaviorNone', { defaultValue: 'No action' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.album.playbackTitle', { defaultValue: 'Autoplay & Video Behavior' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.album.playbackHint', { defaultValue: 'Only affects the overview album carousel card, not the album main page.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={config.autoRotate}
                onChange={(e) => {
                  updateConfig({ autoRotate: e.target.checked });
                }}
              />
              {t('settings.app.album.autoRotateToggle', { defaultValue: 'Enable auto carousel' })}
            </label>
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={config.videoAutoPlay}
                onChange={(e) => {
                  updateConfig({ videoAutoPlay: e.target.checked });
                }}
              />
              {t('settings.app.album.videoAutoPlayToggle', { defaultValue: 'Autoplay videos' })}
            </label>
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={config.videoMuted}
                onChange={(e) => {
                  updateConfig({ videoMuted: e.target.checked });
                }}
              />
              {t('settings.app.album.videoMutedToggle', { defaultValue: 'Mute video playback' })}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
