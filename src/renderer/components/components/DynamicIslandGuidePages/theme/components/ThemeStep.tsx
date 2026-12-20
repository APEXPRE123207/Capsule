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
 * @file ThemeStep.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { THEME_MODE_OPTIONS, OPACITY_MIN, OPACITY_MAX } from '../config/themeOptions';
import { useThemeSetting } from '../hooks/useThemeSetting';
import type { ThemeStepProps } from '../types';

export function ThemeStep({ onNext, onPrev }: ThemeStepProps): ReactElement {
  const { t } = useTranslation();
  const { mode, opacity, setMode, setOpacity } = useThemeSetting();

  return (
    <div className="guide-step">
      <div className="guide-step-header">
        <h2>{t('guide.theme.title', { defaultValue: 'Appearance' })}</h2>
        <p>{t('guide.theme.subtitle', { defaultValue: 'Choose theme mode and adjust transparency' })}</p>
      </div>
      <div className="guide-theme-content">
        <div className="guide-theme-section">
          <span className="guide-theme-label">
            {t('guide.theme.modeLabel', { defaultValue: 'Theme Mode' })}
          </span>
          <div className="guide-theme-mode-list">
            {THEME_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`guide-theme-mode-btn${mode === opt.value ? ' selected' : ''}`}
                onClick={(): void => { setMode(opt.value); }}
              >
                <img className="guide-theme-mode-icon" src={opt.icon} alt="" />
                <span>{t(opt.labelKey, { defaultValue: opt.value })}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="guide-theme-section">
          <span className="guide-theme-label">
            {t('guide.theme.opacityLabel', { defaultValue: 'Opacity' })}
          </span>
          <div className="guide-theme-opacity">
            <input
              type="range"
              min={OPACITY_MIN}
              max={OPACITY_MAX}
              value={opacity}
              className="guide-theme-slider"
              onInput={(e): void => {
                setOpacity(Number((e.target as HTMLInputElement).value));
              }}
            />
            <span className="guide-theme-opacity-value">{opacity}%</span>
          </div>
        </div>
      </div>
      <div className="guide-step-footer">
        <button className="guide-prev-btn" onClick={onPrev}>
          {t('guide.actions.prev', { defaultValue: 'Previous' })}
        </button>
        <button className="guide-next-btn" onClick={onNext}>
          {t('guide.actions.next', { defaultValue: 'Next' })}
        </button>
      </div>
    </div>
  );
}
