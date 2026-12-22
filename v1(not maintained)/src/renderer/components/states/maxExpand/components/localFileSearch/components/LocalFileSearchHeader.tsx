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
 * @file LocalFileSearchHeader.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocalFileSearchHeaderProps } from '../types/localFileSearchTypes';

export function LocalFileSearchHeader({ countText }: LocalFileSearchHeaderProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="local-file-search-header">
      <span className="local-file-search-title">{t('maxExpand.localFileSearch.title', { defaultValue: 'Local File Search' })}</span>
      <span className="local-file-search-count">{countText}</span>
    </div>
  );
}
