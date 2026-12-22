

/**
 * @file LocalFileSearchConfigPanel.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocalFileSearchConfigPanelProps } from '../types/localFileSearchTypes';

export function LocalFileSearchConfigPanel({
  resultLimit, setResultLimit,
  matchScope, setMatchScope,
  matchMode, setMatchMode,
  maxDepth, setMaxDepth,
  extensionsInput, setExtensionsInput,
  excludeDirsInput, setExcludeDirsInput,
  includeDirectories, setIncludeDirectories,
  includeFiles, setIncludeFiles,
  includeHidden, setIncludeHidden,
  caseSensitive, setCaseSensitive,
}: LocalFileSearchConfigPanelProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="local-file-search-config-panel">
      <label className="local-file-search-config-item">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.limitLabel', { defaultValue: 'Result Limit' })}
        </span>
        <select
          className="local-file-search-config-select"
          value={String(resultLimit)}
          onChange={(e) => {
            const nextLimit = Number(e.target.value);
            if (Number.isFinite(nextLimit) && nextLimit > 0) {
              setResultLimit(nextLimit);
            }
          }}
        >
          <option value="50">50</option>
          <option value="120">120</option>
          <option value="300">300</option>
        </select>
      </label>

      <label className="local-file-search-config-item">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.matchScopeLabel', { defaultValue: 'Match Scope' })}
        </span>
        <select
          className="local-file-search-config-select"
          value={matchScope}
          onChange={(e) => {
            const nextValue = e.target.value;
            if (nextValue === 'name' || nextValue === 'path') {
              setMatchScope(nextValue);
            }
          }}
        >
          <option value="name">{t('maxExpand.localFileSearch.matchScopeName', { defaultValue: 'File Name' })}</option>
          <option value="path">{t('maxExpand.localFileSearch.matchScopePath', { defaultValue: 'Full Path' })}</option>
        </select>
      </label>

      <label className="local-file-search-config-item">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.matchModeLabel', { defaultValue: 'Match Mode' })}
        </span>
        <select
          className="local-file-search-config-select"
          value={matchMode}
          onChange={(e) => {
            const nextValue = e.target.value;
            if (nextValue === 'contains' || nextValue === 'startsWith' || nextValue === 'endsWith' || nextValue === 'exact') {
              setMatchMode(nextValue);
            }
          }}
        >
          <option value="contains">{t('maxExpand.localFileSearch.matchModeContains', { defaultValue: 'Contains' })}</option>
          <option value="startsWith">{t('maxExpand.localFileSearch.matchModeStartsWith', { defaultValue: 'Starts With' })}</option>
          <option value="endsWith">{t('maxExpand.localFileSearch.matchModeEndsWith', { defaultValue: 'Ends With' })}</option>
          <option value="exact">{t('maxExpand.localFileSearch.matchModeExact', { defaultValue: 'Exact' })}</option>
        </select>
      </label>

      <label className="local-file-search-config-item">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.depthLabel', { defaultValue: 'Max Depth' })}
        </span>
        <select
          className="local-file-search-config-select"
          value={String(maxDepth)}
          onChange={(e) => {
            const nextDepth = Number(e.target.value);
            if (Number.isFinite(nextDepth) && nextDepth >= 0) {
              setMaxDepth(nextDepth);
            }
          }}
        >
          <option value="2">2</option>
          <option value="4">4</option>
          <option value="8">8</option>
          <option value="12">12</option>
        </select>
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--input">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.extensionsLabel', { defaultValue: 'File extensions' })}
        </span>
        <input
          className="local-file-search-config-input"
          value={extensionsInput}
          onChange={(e) => setExtensionsInput(e.target.value)}
          placeholder={t('maxExpand.localFileSearch.extensionsPlaceholder', { defaultValue: 'e.g. pdf,docx,ts' })}
        />
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--input">
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.excludeDirsLabel', { defaultValue: 'Exclude directories' })}
        </span>
        <input
          className="local-file-search-config-input"
          value={excludeDirsInput}
          onChange={(e) => setExcludeDirsInput(e.target.value)}
          placeholder={t('maxExpand.localFileSearch.excludeDirsPlaceholder', { defaultValue: 'e.g. dist,build,coverage' })}
        />
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--checkbox">
        <input
          type="checkbox"
          checked={includeDirectories}
          onChange={(e) => setIncludeDirectories(e.target.checked)}
        />
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.includeFolders', { defaultValue: 'Include folders in results' })}
        </span>
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--checkbox">
        <input
          type="checkbox"
          checked={includeFiles}
          onChange={(e) => setIncludeFiles(e.target.checked)}
        />
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.includeFiles', { defaultValue: 'Include files in results' })}
        </span>
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--checkbox">
        <input
          type="checkbox"
          checked={includeHidden}
          onChange={(e) => setIncludeHidden(e.target.checked)}
        />
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.includeHidden', { defaultValue: 'Include hidden items' })}
        </span>
      </label>

      <label className="local-file-search-config-item local-file-search-config-item--checkbox">
        <input
          type="checkbox"
          checked={caseSensitive}
          onChange={(e) => setCaseSensitive(e.target.checked)}
        />
        <span className="local-file-search-config-label">
          {t('maxExpand.localFileSearch.caseSensitive', { defaultValue: 'Case sensitive' })}
        </span>
      </label>
    </div>
  );
}
