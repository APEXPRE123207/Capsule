

/**
 * @file indexSettingsSearch.tsx
       
 */

import { memo, useCallback, useMemo, useState, type ChangeEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import {
  SEARCHABLE_SETTINGS,
  SETTINGS_TAB_ICONS,
  type SearchableSettingItem,
  type AppSettingsPageKey,
  type MusicSettingsPageKey,
  type AiSettingsPageKey,
  type NetworkSettingsPageKey,
  type SettingsSidebarTabKey,
} from '../../utils/settingsConfig';

interface IndexSettingsSearchProps {
  setAppSettingsPage: (page: AppSettingsPageKey) => void;
  setMusicSettingsPage: (page: MusicSettingsPageKey) => void;
  setAiSettingsPage?: (page: AiSettingsPageKey) => void;
  setNetworkSettingsPage?: (page: NetworkSettingsPageKey) => void;
  setActiveTab: (tab: SettingsSidebarTabKey) => void;
  onAction?: (actionId: string) => void;
}

function getSearchItemIcon(item: SearchableSettingItem): string | undefined {
  if (item.appPage) return SETTINGS_TAB_ICONS[item.appPage];
  if (item.musicPage) return SETTINGS_TAB_ICONS[`music-${item.musicPage}` as keyof typeof SETTINGS_TAB_ICONS] ?? SETTINGS_TAB_ICONS.music;
  if (item.aiPage) return SETTINGS_TAB_ICONS.ai;
  if (item.networkPage) return SETTINGS_TAB_ICONS.network;
  return SETTINGS_TAB_ICONS[item.tab as keyof typeof SETTINGS_TAB_ICONS];
}

function IndexSettingsSearch({
  setAppSettingsPage,
  setMusicSettingsPage,
  setAiSettingsPage,
  setNetworkSettingsPage,
  setActiveTab,
  onAction,
}: IndexSettingsSearchProps): ReactElement {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const searchIndex = useMemo(() => {
    if (!hasSearched) return [];
    return SEARCHABLE_SETTINGS.map((item) => {
      const localizedLabel = item.labelKey ? t(item.labelKey, { defaultValue: item.label }) : item.label;
      const localizedDesc = item.descKey ? t(item.descKey, { defaultValue: item.desc }) : item.desc;
      return {
        localizedLabel,
        localizedDesc,
        ...item,
        normalizedLabel: localizedLabel.toLowerCase(),
        normalizedDesc: localizedDesc.toLowerCase(),
        icon: getSearchItemIcon(item),
      };
    });
  }, [hasSearched, t]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;
    return searchIndex.filter((item) => item.normalizedLabel.includes(query) || item.normalizedDesc.includes(query));
  }, [searchQuery, searchIndex]);

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    const nextQuery = event.target.value;
    setSearchQuery(nextQuery);
    if (nextQuery.trim()) setHasSearched(true);
  }, []);

  const clearSearch = useCallback((): void => setSearchQuery(''), []);

  return (
    <div className="settings-index-search-wrap">
      <span className="settings-index-search-icon" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
      </span>
      <input className="settings-index-search-input"
        type="text"
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder={t('settings.index.searchPlaceholder', { defaultValue: 'Search settings items...' })}
      />
      {searchQuery && (
        <button className="settings-index-search-clear" type="button" onClick={clearSearch} aria-label={t('settings.index.searchClear', { defaultValue: 'Clear search' })}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      )}
      {searchResults && (
        <div className="settings-index-search-dropdown">
          {searchResults.length === 0 ? (
            <div className="settings-index-search-dropdown-empty">{t('settings.index.searchEmpty', { defaultValue: 'No matching settings item found' })}</div>
          ) : (
            searchResults.map((item) => (
              <button key={`${item.tab}-${item.labelKey ?? item.label}`}
                className="settings-index-search-dropdown-item"
                type="button"
                onClick={() => {
                  if (item.appPage) {
                    setAppSettingsPage(item.appPage);
                    setActiveTab('app');
                  } else if (item.musicPage) {
                    setMusicSettingsPage(item.musicPage);
                    setActiveTab('music');
                  } else if (item.aiPage && setAiSettingsPage) {
                    setAiSettingsPage(item.aiPage);
                    setActiveTab('ai');
                  } else if (item.networkPage && setNetworkSettingsPage) {
                    setNetworkSettingsPage(item.networkPage);
                    setActiveTab('network');
                  } else if (item.actionId && onAction) {
                    onAction(item.actionId);
                  } else {
                    setActiveTab(item.tab);
                  }
                  setSearchQuery('');
                }}
              >
                <div className="settings-index-search-dropdown-text">
                  <span className="settings-index-search-dropdown-title">{item.localizedLabel}</span>
                  <span className="settings-index-search-dropdown-desc">{item.localizedDesc}</span>
                </div>
                {item.icon && (
                  <img className="settings-index-search-dropdown-icon" src={item.icon} alt="" aria-hidden="true" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default memo(IndexSettingsSearch);
