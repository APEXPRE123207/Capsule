



import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { resolveBgMediaPreviewUrl } from '../../../../../config/dynamicIslandBackgroundMedia';
import type { AlbumItem, AlbumMeta, IslandBgMediaConfig, UseAlbumViewerActionsReturn } from '../types/albumTypes';
import { ISLAND_BG_IMAGE_STORE_KEY, ISLAND_BG_MEDIA_STORE_KEY, LOCAL_ISLAND_BG_SYNC_EVENT } from '../config/albumConfig';


export function useAlbumViewerActions(
  activeMeta: AlbumMeta | undefined,
  setStatusMessage: React.Dispatch<React.SetStateAction<string>>,

  resetZoom: () => void,
): UseAlbumViewerActionsReturn {
  const { t } = useTranslation();


  const handleOpenInExplorer = useCallback((item: AlbumItem): void => {
    window.api.openInExplorer(item.path).then((ok) => {
      if (!ok) setStatusMessage(t('albumTab.status.openInExplorerFailed', { name: item.name }));
    }).catch(() => {
      setStatusMessage(t('albumTab.status.openInExplorerFailed', { name: item.name }));
    });
  }, [t, setStatusMessage]);


  const handleSaveAs = useCallback((item: AlbumItem): void => {
    window.api.saveImageAs(item.path).then((result) => {
      if (result.ok && result.filePath) {
        setStatusMessage(t('albumTab.status.saveAsSuccess', { name: item.name }));
        return;
      }
      if (result.canceled) {
        setStatusMessage(t('albumTab.status.saveAsCanceled'));
        return;
      }
      setStatusMessage(t('albumTab.status.saveAsFailed', { name: item.name }));
    }).catch(() => {
      setStatusMessage(t('albumTab.status.saveAsFailed', { name: item.name }));
    });
  }, [t, setStatusMessage]);


  const handleSetAsIslandBackground = useCallback((item: AlbumItem): void => {
    const media: IslandBgMediaConfig = { type: item.mediaType, source: item.path };
    const previewPromise = item.mediaType === 'video'
      ? resolveBgMediaPreviewUrl(media)
      : (activeMeta?.dataUrl ? Promise.resolve(activeMeta.dataUrl) : window.api.loadWallpaperFile(item.path));

    previewPromise.then((previewUrl) => {
      if (!previewUrl) {
        setStatusMessage(t('albumTab.status.setIslandBackgroundFailed'));
        return;
      }
      window.dispatchEvent(new CustomEvent(LOCAL_ISLAND_BG_SYNC_EVENT, {
        detail: { media, previewUrl, image: previewUrl },
      }));
      Promise.all([
        window.api.storeWrite(ISLAND_BG_MEDIA_STORE_KEY, media),
        window.api.storeWrite(ISLAND_BG_IMAGE_STORE_KEY, item.mediaType === 'image' ? item.path : null),
        window.api.settingsPreview('store:island-bg-media', media),
        window.api.settingsPreview('store:island-bg-image', item.mediaType === 'image' ? item.path : null),
      ]).then(() => {
        setStatusMessage(t('albumTab.status.setIslandBackgroundSuccess', { name: item.name }));
      }).catch(() => {
        setStatusMessage(t('albumTab.status.setIslandBackgroundFailed'));
      });
    }).catch(() => {
      setStatusMessage(t('albumTab.status.setIslandBackgroundFailed'));
    });
  }, [t, setStatusMessage, activeMeta]);


  const handleOriginalZoom = useCallback((): void => {
    resetZoom();
    setStatusMessage(t('albumTab.status.zoomReset'));
  }, [resetZoom, setStatusMessage, t]);

  return { handleOpenInExplorer, handleSaveAs, handleSetAsIslandBackground, handleOriginalZoom };
}
