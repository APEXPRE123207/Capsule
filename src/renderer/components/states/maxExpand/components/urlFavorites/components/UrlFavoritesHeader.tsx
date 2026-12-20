

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { UrlFavoritesHeaderProps } from '../types/urlFavoritesTypes';

export function UrlFavoritesHeader({ activeFolder, visibleCount, totalCount }: UrlFavoritesHeaderProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="url-favorites-header">
      <span className="url-favorites-title">{t('urlFavoritesTab.title', { defaultValue: 'URL Favorites' })}</span>
      <span className="url-favorites-count">
        {activeFolder
          ? t('urlFavoritesTab.filteredCount', { defaultValue: '{{count}} / {{total}} items', count: visibleCount, total: totalCount })
          : t('urlFavoritesTab.count', { defaultValue: '{{count}} items', count: totalCount })}
      </span>
    </div>
  );
}
