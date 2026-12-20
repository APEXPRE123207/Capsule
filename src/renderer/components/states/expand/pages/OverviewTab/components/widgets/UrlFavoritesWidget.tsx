



import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getWebsiteFaviconUrl } from '../../../../../../../api/site/siteMetaApi';
import { SvgIcon } from '../../../../../../../utils/SvgIcon';
import { URL_FAVORITES_STORE_KEY, type UrlFavoriteItem } from '../../utils/overviewUtils';

interface UrlFavoritesWidgetProps {
  openUrlFavoritesPage: () => void;
}


export function UrlFavoritesWidget({ openUrlFavoritesPage }: UrlFavoritesWidgetProps): React.ReactElement {
  const { t } = useTranslation();
  const [favorites, setFavorites] = useState<UrlFavoriteItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(URL_FAVORITES_STORE_KEY).then((data) => {
      if (cancelled) return;
      if (Array.isArray(data)) setFavorites(data as UrlFavoriteItem[]);
    }).catch(() => {
      try {
        const raw = localStorage.getItem('eIsland_url_favorites');
        if (raw && !cancelled) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) setFavorites(parsed as UrlFavoriteItem[]);
        }
      } catch {
        // noop
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const goToUrlFavorites = (): void => {
    openUrlFavoritesPage();
  };

  const handleOpen = (url: string): void => {
    window.api.clipboardOpenUrl(url).catch(() => { });
  };

  const shown = favorites.slice(0, 5);

  return (
    <div className="ov-dash-widget ov-dash-url-favorites-widget">
      <div className="ov-dash-widget-header">
        <span className="ov-dash-widget-title ov-dash-widget-title--link" onClick={goToUrlFavorites}>{t('overview.urlFavorites.title', { defaultValue: 'URL Favorites' })}</span>
        <span className="ov-dash-url-favorites-count">{t('overview.urlFavorites.count', { defaultValue: '{{count}} items', count: favorites.length })}</span>
      </div>
      {shown.length === 0 ? (
        <div className="ov-dash-url-favorites-empty">{t('overview.urlFavorites.empty', { defaultValue: 'No favorites' })}</div>
      ) : (
        <div className="ov-dash-url-favorites-list">
          {shown.map((item) => (
            <div
              key={item.id}
              className="ov-dash-url-favorites-item"
              onClick={() => handleOpen(item.url)}
              title={item.url}
            >
              <img className="ov-dash-url-favorites-favicon" src={getWebsiteFaviconUrl(item.url)} alt="" onError={(e) => { (e.target as HTMLImageElement).src = SvgIcon.LINK; }} />
              <span className="ov-dash-url-favorites-name">
                {item.title && item.title !== item.url ? item.title : item.url}
              </span>
              {item.note && <span className="ov-dash-url-favorites-note">{item.note}</span>}
            </div>
          ))}
          {favorites.length > 5 && (
            <div className="ov-dash-url-favorites-more" onClick={goToUrlFavorites}>
              {t('overview.urlFavorites.viewAll', { defaultValue: 'View all {{count}} favorites', count: favorites.length })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
