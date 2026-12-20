

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_FORMATS } from '../config/urlFavoritesConfig';
import type { UrlFavoritesImportExportPanelProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesImportExportPanel({
  importExportOpen,
  importInputRef,
  importFormat,
  setImportFormat,
  exportFormat,
  setExportFormat,
  onImportClick,
  onImportFile,
  onExport,
  hasFavorites,
}: UrlFavoritesImportExportPanelProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div
      id="url-favorites-import-export-panel"
      className={`url-favorites-import-export-panel${importExportOpen ? ' url-favorites-import-export-panel--open' : ''}`}
    >
      <input
        ref={importInputRef}
        className="url-favorites-file-input"
        type="file"
        accept={importFormat === 'json' ? '.json,application/json' : '.html,.htm,text/html'}
        onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
      />
      <div className="url-favorites-format-group" aria-label={t('urlFavoritesTab.import.formatAria', { defaultValue: 'Import format' })}>
        {SUPPORTED_FORMATS.map((format) => (
          <button
            key={`import-${format}`}
            className={`url-favorites-format-btn${importFormat === format ? ' url-favorites-format-btn--active' : ''}`}
            type="button"
            onClick={() => setImportFormat(format)}
          >
            {format.toUpperCase()}
          </button>
        ))}
      </div>
      <button className="url-favorites-secondary-action" type="button" onClick={onImportClick}>
        {t('urlFavoritesTab.actions.import', { defaultValue: 'Import' })}
      </button>
      <div className="url-favorites-format-group" aria-label={t('urlFavoritesTab.export.formatAria', { defaultValue: 'Export format' })}>
        {SUPPORTED_FORMATS.map((format) => (
          <button
            key={`export-${format}`}
            className={`url-favorites-format-btn${exportFormat === format ? ' url-favorites-format-btn--active' : ''}`}
            type="button"
            onClick={() => setExportFormat(format)}
          >
            {format.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        className="url-favorites-secondary-action"
        type="button"
        onClick={onExport}
        disabled={!hasFavorites}
      >
        {t('urlFavoritesTab.actions.export', { defaultValue: 'Export' })}
      </button>
    </div>
  );
}
