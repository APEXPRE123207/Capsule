

import { useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import type { UrlFavoriteItem, UrlFavoritesFormat } from '../types/urlFavoritesTypes';
import {
  parseImportedFavorites,
  mergeFavorites,
  serializeFavoritesToJson,
  serializeFavoritesToHtml,
} from '../utils/urlFavoritesUtils';

export interface UseUrlFavoritesImportExportReturn {
  importFormat: UrlFavoritesFormat;
  setImportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  exportFormat: UrlFavoritesFormat;
  setExportFormat: Dispatch<SetStateAction<UrlFavoritesFormat>>;
  importInputRef: React.RefObject<HTMLInputElement | null>;
  handleImportClick: () => void;
  handleImportFile: (file: File | null) => void;
  handleExport: () => void;
}

export function useUrlFavoritesImportExport(
  favorites: UrlFavoriteItem[],
  setFavorites: Dispatch<SetStateAction<UrlFavoriteItem[]>>,
  showStatusMessage: (message: string) => void,
): UseUrlFavoritesImportExportReturn {
  const { t } = useTranslation();
  const [importFormat, setImportFormat] = useState<UrlFavoritesFormat>('json');
  const [exportFormat, setExportFormat] = useState<UrlFavoritesFormat>('json');
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = (): void => {
    importInputRef.current?.click();
  };

  const handleImportFile = (file: File | null): void => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const content = typeof reader.result === 'string' ? reader.result : '';
        const imported = parseImportedFavorites(content, importFormat);
        if (imported.length === 0) {
          showStatusMessage(t('urlFavoritesTab.messages.importEmpty', { defaultValue: 'No importable favorites found' }));
          return;
        }
        const next = mergeFavorites(favorites, imported);
        const addedCount = next.length - favorites.length;
        if (addedCount === 0) {
          showStatusMessage(t('urlFavoritesTab.messages.importEmpty', { defaultValue: 'No importable favorites found' }));
          return;
        }
        setFavorites(next);
        showStatusMessage(t('urlFavoritesTab.messages.importSuccess', { defaultValue: 'Imported {{count}} favorites', count: addedCount }));
      } catch {
        showStatusMessage(t('urlFavoritesTab.messages.importFailed', { defaultValue: 'Import failed, please check the file format' }));
      } finally {
        if (importInputRef.current) importInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      showStatusMessage(t('urlFavoritesTab.messages.importFailed', { defaultValue: 'Import failed, please check the file format' }));
      if (importInputRef.current) importInputRef.current.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleExport = (): void => {
    const isJson = exportFormat === 'json';
    const content = isJson
      ? serializeFavoritesToJson(favorites)
      : serializeFavoritesToHtml(favorites, t('urlFavoritesTab.folders.uncategorized', { defaultValue: 'Uncategorized' }));
    const date = new Date().toISOString().slice(0, 10);
    window.api.saveTextFile({
      defaultPath: `eIsland-url-favorites-${date}.${isJson ? 'json' : 'html'}`,
      content,
      filters: isJson
        ? [{ name: 'JSON', extensions: ['json'] }]
        : [{ name: 'HTML', extensions: ['html', 'htm'] }],
    }).then((result) => {
      if (result.ok) {
        showStatusMessage(t('urlFavoritesTab.messages.exportSuccess', { defaultValue: 'Exported {{count}} favorites', count: favorites.length }));
        return;
      }
      if (!result.canceled) {
        showStatusMessage(t('urlFavoritesTab.messages.exportFailed', { defaultValue: 'Export failed, please try again' }));
      }
    }).catch(() => {
      showStatusMessage(t('urlFavoritesTab.messages.exportFailed', { defaultValue: 'Export failed, please try again' }));
    });
  };

  return {
    importFormat,
    setImportFormat,
    exportFormat,
    setExportFormat,
    importInputRef,
    handleImportClick,
    handleImportFile,
    handleExport,
  };
}
