/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file LocalFileSearchQueryRow.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocalFileSearchQueryRowProps } from '../types/localFileSearchTypes';

export function LocalFileSearchQueryRow({
  keyword, setKeyword, loading, showConfig, setShowConfig, onSearch,
}: LocalFileSearchQueryRowProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="local-file-search-query-row">
      <input
        className="local-file-search-query-input"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            onSearch();
          }
        }}
        placeholder={t('maxExpand.localFileSearch.keywordPlaceholder', { defaultValue: 'Enter filename keyword, e.g. report, .pdf' })}
      />
      <button type="button" className="local-file-search-btn" onClick={onSearch}>
        {loading
          ? t('maxExpand.localFileSearch.searching', { defaultValue: 'Searching...' })
          : t('maxExpand.localFileSearch.search', { defaultValue: 'Search' })}
      </button>
      <button
        type="button"
        className={`local-file-search-btn local-file-search-config-toggle${showConfig ? ' active' : ''}`}
        onClick={() => setShowConfig((prev) => !prev)}
      >
        {t('maxExpand.localFileSearch.config', { defaultValue: 'Config' })}
      </button>
    </div>
  );
}
