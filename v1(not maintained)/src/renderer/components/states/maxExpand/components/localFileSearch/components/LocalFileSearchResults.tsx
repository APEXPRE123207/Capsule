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
 * @file LocalFileSearchResults.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocalFileSearchResultsProps } from '../types/localFileSearchTypes';

export function LocalFileSearchResults({ loading, results, iconMap }: LocalFileSearchResultsProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="local-file-search-results">
      {loading ? (
        <div className="local-file-search-empty">{t('maxExpand.localFileSearch.loading', { defaultValue: 'Scanning local files...' })}</div>
      ) : results.length === 0 ? (
        <div className="local-file-search-empty">{t('maxExpand.localFileSearch.empty', { defaultValue: 'No results yet. Try another keyword or folder.' })}</div>
      ) : (
        results.map((item) => (
          <button
            key={item.path}
            type="button"
            className="local-file-search-item"
            onDoubleClick={() => {
              void window.api.openFile(item.path);
            }}
            title={item.path}
          >
            <span className="local-file-search-item-icon-wrap">
              {item.isDirectory ? (
                <span className="local-file-search-item-icon-placeholder">📁</span>
              ) : iconMap[item.path] ? (
                <img
                  className="local-file-search-item-icon"
                  src={`data:image/png;base64,${iconMap[item.path]}`}
                  alt=""
                  aria-hidden="true"
                />
              ) : (
                <span className="local-file-search-item-icon-placeholder">📄</span>
              )}
            </span>
            <span className="local-file-search-item-main">
              <span className="local-file-search-item-name">{item.name}</span>
              <span className="local-file-search-item-path">{item.path}</span>
            </span>
          </button>
        ))
      )}
    </div>
  );
}
